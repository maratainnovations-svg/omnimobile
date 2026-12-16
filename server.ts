import express from 'express';
import http from 'http';
import path from 'path';
import os from 'os';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import { WebSocketServer, WebSocket } from 'ws';
import { parseAndroidManifest } from './server/axmlParser';
import { escapeHtml, safeFetchPublicUrl, validateWsOrHttpEndpoint } from './server/security';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOAD_DIR = path.resolve(os.tmpdir(), 'omnimobile-apks');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

interface StoredApkRecord {
  id: string;
  originalName: string;
  packageName: string;
  appName: string;
  versionName: string;
  versionCode: number;
  minSdkVersion?: string;
  targetSdkVersion?: string;
  size: string;
  sha256: string;
  isSplitApk: boolean;
  splits: string[];
  permissions: string[];
  activities: string[];
  uploadedAt: string;
}

const storedApks = new Map<string, StoredApkRecord>();

interface RemoteRuntimeState {
  mode: 'simulated' | 'remote';
  connected: boolean;
  endpoint: string | null;
  lastHeartbeat: string | null;
  capabilities: string[];
}

const runtimeState: RemoteRuntimeState = {
  mode: process.env.ANDROID_RUNTIME_WS_URL ? 'remote' : 'simulated',
  connected: false,
  endpoint: process.env.ANDROID_RUNTIME_WS_URL || null,
  lastHeartbeat: null,
  capabilities: ['manifest-axml-parser', 'split-apk-inspector', 'http-mobile-proxy', 'pwa-sandbox'],
};

let upstreamSocket: WebSocket | null = null;
const frontendClients = new Set<WebSocket>();

function broadcastRuntimeStatus() {
  const payload = JSON.stringify({ type: 'runtime-status', status: runtimeState });
  for (const client of frontendClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

function connectUpstreamRuntime(endpoint: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const parsed = validateWsOrHttpEndpoint(endpoint);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        parsed.protocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
      }

      if (upstreamSocket) {
        try { upstreamSocket.close(); } catch { /* ignore */ }
        upstreamSocket = null;
      }

      const ws = new WebSocket(parsed.toString());
      const timer = setTimeout(() => {
        ws.terminate();
        reject(new Error('Connection timed out waiting for remote Android runtime bridge.'));
      }, 6000);

      ws.on('open', () => {
        clearTimeout(timer);
        upstreamSocket = ws;
        runtimeState.mode = 'remote';
        runtimeState.connected = true;
        runtimeState.endpoint = parsed.toString();
        runtimeState.lastHeartbeat = new Date().toISOString();
        if (!runtimeState.capabilities.includes('native-android-vm')) {
          runtimeState.capabilities.push('native-android-vm');
        }
        broadcastRuntimeStatus();
        resolve();
      });

      ws.on('message', (data) => {
        runtimeState.lastHeartbeat = new Date().toISOString();
        const text = typeof data === 'string' ? data : data.toString('utf8');
        for (const client of frontendClients) {
          if (client.readyState === WebSocket.OPEN) {
            client.send(text);
          }
        }
      });

      ws.on('close', () => {
        upstreamSocket = null;
        runtimeState.connected = false;
        runtimeState.mode = 'simulated';
        runtimeState.capabilities = runtimeState.capabilities.filter(c => c !== 'native-android-vm');
        broadcastRuntimeStatus();
      });

      ws.on('error', (err) => {
        clearTimeout(timer);
        upstreamSocket = null;
        runtimeState.connected = false;
        runtimeState.mode = 'simulated';
        broadcastRuntimeStatus();
        reject(new Error(err.message || 'Unable to connect to remote Android runtime WebSocket.'));
      });
    } catch (err: any) {
      reject(err);
    }
  });
}

function selectBestIconPath(fileNames: string[]): string | null {
  const candidates = fileNames.filter(
    name =>
      (name.includes('res/drawable') || name.includes('res/mipmap') || name.includes('res/ic_')) &&
      (name.endsWith('.png') || name.endsWith('.webp') || name.endsWith('.jpg'))
  );
  if (candidates.length === 0) return null;

  const scorePath = (p: string): number => {
    let score = 0;
    if (p.includes('ic_launcher') && !p.includes('round')) score += 50;
    else if (p.includes('ic_launcher')) score += 40;
    if (p.includes('xxxhdpi')) score += 30;
    else if (p.includes('xxhdpi')) score += 25;
    else if (p.includes('xhdpi')) score += 20;
    else if (p.includes('hdpi')) score += 15;
    else if (p.includes('mdpi')) score += 10;
    if (p.endsWith('.png')) score += 5;
    return score;
  };

  candidates.sort((a, b) => scorePath(b) - scorePath(a));
  return candidates[0];
}

function resolveConfinedPath(id: string): string {
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
    throw new Error('Invalid APK identifier.');
  }
  const target = path.resolve(UPLOAD_DIR, `${id}.apk`);
  if (!target.startsWith(UPLOAD_DIR + path.sep)) {
    throw new Error('Invalid file path.');
  }
  return target;
}

const USER_AGENTS: Record<string, string> = {
  ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.135 Mobile Safari/537.36',
  desktop: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '60mb' }));
  app.use(express.urlencoded({ extended: true, limit: '60mb' }));

  // Runtime status endpoints
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, runtime: runtimeState });
  });

  app.get('/api/runtime/status', (_req, res) => {
    res.json(runtimeState);
  });

  app.post('/api/runtime/connect', async (req, res) => {
    const { endpoint } = req.body || {};
    if (!endpoint || typeof endpoint !== 'string') {
      return res.status(400).json({ error: 'A valid WebSocket or HTTP bridge URL is required.' });
    }
    try {
      await connectUpstreamRuntime(endpoint.trim());
      res.json({ success: true, status: runtimeState });
    } catch (err: any) {
      res.status(502).json({
        error: err.message || 'Failed to connect to remote Android runtime.',
        status: runtimeState,
      });
    }
  });

  app.post('/api/runtime/disconnect', (_req, res) => {
    if (upstreamSocket) {
      try { upstreamSocket.close(); } catch { /* ignore */ }
      upstreamSocket = null;
    }
    runtimeState.connected = false;
    runtimeState.mode = 'simulated';
    runtimeState.endpoint = null;
    runtimeState.capabilities = runtimeState.capabilities.filter(c => c !== 'native-android-vm');
    broadcastRuntimeStatus();
    res.json({ success: true, status: runtimeState });
  });

  // Real APK & Split APK (.apk, .apks, .xapk) Upload & Binary AXML Parser
  app.post('/api/parse-apk', async (req, res) => {
    try {
      const { fileData, fileName } = req.body || {};
      if (!fileData || typeof fileData !== 'string' || !fileName || typeof fileName !== 'string') {
        return res.status(400).json({ error: 'No APK package data provided.' });
      }

      const safeFileName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
      const lowerName = safeFileName.toLowerCase();
      if (!lowerName.endsWith('.apk') && !lowerName.endsWith('.apks') && !lowerName.endsWith('.xapk')) {
        return res.status(400).json({ error: 'Unsupported package format. Upload .apk, .apks, or .xapk.' });
      }

      const buffer = Buffer.from(fileData, 'base64');
      if (buffer.length === 0) {
        return res.status(400).json({ error: 'Uploaded package file is empty.' });
      }

      const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
      const outerZip = await JSZip.loadAsync(buffer);
      const outerFiles = Object.keys(outerZip.files);

      let targetZip = outerZip;
      let isSplitApk = false;
      let splits: string[] = [];
      let xapkMeta: Record<string, any> | null = null;

      // Handle Split APK Bundles (.apks / .xapk)
      const innerApks = outerFiles.filter(f => f.toLowerCase().endsWith('.apk') && !outerZip.files[f].dir);
      if (!outerFiles.some(f => f === 'AndroidManifest.xml') && innerApks.length > 0) {
        isSplitApk = true;
        splits = innerApks;

        const manifestJsonEntry = outerZip.files['manifest.json'];
        if (manifestJsonEntry) {
          try {
            xapkMeta = JSON.parse(await manifestJsonEntry.async('string'));
          } catch { /* ignore malformed manifest.json */ }
        }

        const baseApkPath =
          innerApks.find(f => path.basename(f).toLowerCase() === 'base.apk') ||
          innerApks.find(f => !path.basename(f).toLowerCase().startsWith('split_config')) ||
          innerApks[0];

        const baseApkBuf = await outerZip.files[baseApkPath].async('nodebuffer');
        targetZip = await JSZip.loadAsync(baseApkBuf);
      }

      const targetFiles = Object.keys(targetZip.files);
      const manifestEntry = targetZip.files['AndroidManifest.xml'] ||
        targetFiles.find(f => f.endsWith('/AndroidManifest.xml')) && targetZip.files[targetFiles.find(f => f.endsWith('/AndroidManifest.xml'))!];

      if (!manifestEntry) {
        return res.status(400).json({
          error: 'Invalid Android package: AndroidManifest.xml was not found inside the archive.',
        });
      }

      const manifestBuffer = await manifestEntry.async('nodebuffer');
      const parsedManifest = parseAndroidManifest(manifestBuffer);

      // Extract best icon (from target APK or outer xapk icon.png)
      let iconBase64: string | null = null;
      const bestIconPath = selectBestIconPath(targetFiles);
      if (bestIconPath && targetZip.files[bestIconPath]) {
        const iconBuf = await targetZip.files[bestIconPath].async('nodebuffer');
        const ext = bestIconPath.endsWith('.webp') ? 'webp' : bestIconPath.endsWith('.jpg') ? 'jpeg' : 'png';
        iconBase64 = `data:image/${ext};base64,${iconBuf.toString('base64')}`;
      } else if (outerZip.files['icon.png']) {
        const iconBuf = await outerZip.files['icon.png'].async('nodebuffer');
        iconBase64 = `data:image/png;base64,${iconBuf.toString('base64')}`;
      }

      const baseTitle = safeFileName.replace(/\.[^/.]+$/, '');
      const fallbackAppName = baseTitle
        .split(/[-_]/)
        .filter(Boolean)
        .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      const appName = xapkMeta?.name || parsedManifest.appLabel || fallbackAppName || 'Android Package';
      const packageName =
        parsedManifest.packageName ||
        xapkMeta?.package_name ||
        `unknown.${baseTitle.toLowerCase().replace(/[^a-z0-9]/g, '') || 'package'}`;
      const versionName = parsedManifest.versionName || xapkMeta?.version_name || '1.0.0';
      const versionCode = parsedManifest.versionCode || (xapkMeta?.version_code ? Number(xapkMeta.version_code) : 1);
      const permissions =
        parsedManifest.permissions.length > 0
          ? parsedManifest.permissions
          : Array.isArray(xapkMeta?.permissions)
          ? xapkMeta.permissions
          : [];

      // Securely store uploaded package on disk with UUID
      const storedId = crypto.randomUUID().replace(/-/g, '');
      const targetPath = resolveConfinedPath(storedId);
      fs.writeFileSync(targetPath, buffer);

      const sizeStr = `${(buffer.length / (1024 * 1024)).toFixed(2)} MB`;
      const record: StoredApkRecord = {
        id: storedId,
        originalName: safeFileName,
        packageName,
        appName,
        versionName,
        versionCode,
        minSdkVersion: parsedManifest.minSdkVersion,
        targetSdkVersion: parsedManifest.targetSdkVersion,
        size: sizeStr,
        sha256,
        isSplitApk,
        splits,
        permissions,
        activities: parsedManifest.activities,
        uploadedAt: new Date().toISOString(),
      };
      storedApks.set(storedId, record);

      // If a remote Android runtime bridge is connected, notify it of staged APK
      let runtimeDeployment: 'staged-remote' | 'inspector-only' = 'inspector-only';
      if (runtimeState.connected && upstreamSocket?.readyState === WebSocket.OPEN) {
        upstreamSocket.send(JSON.stringify({
          type: 'apk-staged',
          id: storedId,
          packageName,
          isSplitApk,
        }));
        runtimeDeployment = 'staged-remote';
      }

      res.json({
        success: true,
        storedId,
        packageName,
        versionName,
        versionCode,
        minSdkVersion: parsedManifest.minSdkVersion,
        targetSdkVersion: parsedManifest.targetSdkVersion,
        appName,
        size: sizeStr,
        sha256,
        icon: iconBase64,
        isSplitApk,
        splits,
        permissions,
        activities: parsedManifest.activities,
        parsedBinaryManifest: parsedManifest.parsedBinary,
        runtimeDeployment,
        runtimeConnected: runtimeState.connected,
      });
    } catch (error: any) {
      console.error('APK parsing error:', error);
      res.status(500).json({ error: error.message || 'Failed to parse Android package.' });
    }
  });

  app.get('/api/apks', (_req, res) => {
    res.json({ apks: Array.from(storedApks.values()) });
  });

  app.delete('/api/apks/:id', (req, res) => {
    try {
      const id = req.params.id;
      const targetPath = resolveConfinedPath(id);
      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
      storedApks.delete(id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to delete stored package.' });
    }
  });

  // Execute check: refuse to fake native execution if no Android runtime is connected
  app.post('/api/runtime/launch-apk', (req, res) => {
    const { storedId, packageName } = req.body || {};
    if (!runtimeState.connected || !upstreamSocket || upstreamSocket.readyState !== WebSocket.OPEN) {
      return res.status(503).json({
        supported: false,
        mode: 'simulated',
        error: 'No live Android VM or ADB runtime is connected. Native APK bytecode cannot execute directly inside a browser sandbox without a remote Android runtime bridge.',
      });
    }

    upstreamSocket.send(JSON.stringify({
      type: 'launch-apk',
      storedId,
      packageName,
    }));
    res.json({ supported: true, mode: 'remote', launched: true });
  });

  // Fast check whether a URL allows direct iframe embedding (HEAD with 2.5s timeout)
  app.get('/api/check-embed', async (req, res) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!targetUrl) {
      return res.status(400).json({ embeddable: false, error: 'Missing url parameter' });
    }
    try {
      const parsed = new URL(targetUrl);
      // Google igu=1 supports direct iframe embedding natively
      if (
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        (parsed.hostname === 'google.com' || parsed.hostname.endsWith('.google.com')) &&
        parsed.searchParams.get('igu') === '1'
      ) {
        return res.json({ embeddable: true, finalUrl: parsed.toString(), reason: null });
      }

      let result = await safeFetchPublicUrl(
        targetUrl,
        { 'User-Agent': USER_AGENTS.ios },
        5,
        { method: 'HEAD', timeoutMs: 2500 }
      );
      if (result.response.status === 405 || result.response.status === 501) {
        result = await safeFetchPublicUrl(
          targetUrl,
          { 'User-Agent': USER_AGENTS.ios },
          5,
          { method: 'GET', timeoutMs: 2500 }
        );
      }

      const xfo = (result.response.headers.get('x-frame-options') || '').toLowerCase();
      const csp = (result.response.headers.get('content-security-policy') || '').toLowerCase();

      const blocksXfo = xfo.includes('deny') || xfo.includes('sameorigin');
      let blocksCsp = false;
      const faMatch = csp.match(/frame-ancestors\s+([^;]+)/);
      if (faMatch) {
        const policy = faMatch[1].trim();
        if (policy !== '*' && !policy.includes('https:') && !policy.includes('http:')) {
          blocksCsp = true;
        }
      }

      res.json({
        embeddable: !blocksXfo && !blocksCsp,
        finalUrl: result.finalUrl,
        reason: blocksXfo ? 'X-Frame-Options' : blocksCsp ? 'CSP frame-ancestors' : null,
      });
    } catch (err: any) {
      res.json({ embeddable: false, reason: err?.message || 'Check failed' });
    }
  });

  // Built-in Mobile Browser Start Page
  app.get('/api/home', (req, res) => {
    const theme = req.query.theme === 'light' ? 'light' : 'dark';
    const isDark = theme === 'dark';
    const bg = isDark ? '#020617' : '#f8fafc';
    const cardBg = isDark ? '#0f172a' : '#ffffff';
    const border = isDark ? '#1e293b' : '#e2e8f0';
    const text = isDark ? '#f8fafc' : '#0f172a';
    const muted = isDark ? '#94a3b8' : '#475569';

    const shortcuts = [
      { name: 'Google', url: 'https://www.google.com/webhp?igu=1', badge: 'G', color: '#3b82f6' },
      { name: 'GitHub', url: 'https://github.com', badge: 'GH', color: '#6366f1' },
      { name: 'Hacker News', url: 'https://news.ycombinator.com', badge: 'Y', color: '#f97316' },
      { name: 'Wikipedia', url: 'https://en.wikipedia.org', badge: 'W', color: '#64748b' },
      { name: 'MDN Docs', url: 'https://developer.mozilla.org', badge: 'M', color: '#0ea5e9' },
      { name: 'Tailwind', url: 'https://tailwindcss.com', badge: 'TW', color: '#14b8a6' },
    ];

    const tilesHtml = shortcuts.map(s => `
      <a href="${escapeHtml(s.url)}" data-nav-url="${escapeHtml(s.url)}" class="tile">
        <div class="badge" style="background:${s.color}">${escapeHtml(s.badge)}</div>
        <div class="label">${escapeHtml(s.name)}</div>
      </a>
    `).join('');

    res.setHeader('Content-Type', 'text/html; charset=utf-8').send(`
      <!doctype html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            * { box-sizing: border-box; }
            body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: ${bg}; color: ${text}; padding: 28px 18px; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; }
            .wrap { max-width: 420px; width: 100%; margin: 0 auto; }
            .brand { text-align: center; margin-bottom: 20px; }
            .brand h1 { font-size: 22px; margin: 0 0 4px; font-weight: 800; letter-spacing: -0.02em; }
            .brand p { font-size: 12px; color: ${muted}; margin: 0; }
            .search-form { display: flex; gap: 8px; margin-bottom: 24px; }
            .search-form input { flex: 1; padding: 11px 14px; border-radius: 14px; border: 1px solid ${border}; background: ${cardBg}; color: ${text}; font-size: 13px; outline: none; }
            .search-form input:focus { border-color: #6366f1; }
            .search-form button { padding: 11px 16px; border-radius: 14px; border: none; background: #4f46e5; color: #fff; font-weight: 700; font-size: 13px; cursor: pointer; }
            .section-title { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: ${muted}; font-weight: 700; margin-bottom: 10px; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
            .tile { display: flex; flex-direction: column; align-items: center; text-decoration: none; background: ${cardBg}; border: 1px solid ${border}; border-radius: 16px; padding: 14px 8px; gap: 8px; }
            .tile:hover { border-color: #6366f1; }
            .badge { width: 36px; height: 36px; border-radius: 11px; color: #fff; font-weight: 800; font-size: 13px; display: flex; align-items: center; justify-content: center; }
            .label { font-size: 11px; font-weight: 600; color: ${text}; text-align: center; }
          </style>
        </head>
        <body>
          <div class="wrap">
            <div class="brand">
              <h1>Mobile Browser</h1>
              <p>Search the entire web or enter any website URL</p>
            </div>
            <form class="search-form" id="hf">
              <input type="text" id="hq" placeholder="Search web or type domain (e.g. github.com)" autofocus />
              <button type="submit">Go</button>
            </form>
            <div class="section-title">Quick Shortcuts</div>
            <div class="grid">${tilesHtml}</div>
          </div>
          <script>
            document.getElementById('hf').addEventListener('submit', function(e) {
              e.preventDefault();
              var val = document.getElementById('hq').value.trim();
              if (val) window.parent.postMessage({ type: 'omnimobile-navigate', url: val }, '*');
            });
            document.querySelectorAll('a[data-nav-url]').forEach(function(a) {
              a.addEventListener('click', function(e) {
                e.preventDefault();
                window.parent.postMessage({ type: 'omnimobile-navigate', url: a.getAttribute('data-nav-url') }, '*');
              });
            });
          </script>
        </body>
      </html>
    `);
  });

  // Fast Search Redirect to Google Search (igu=1 iframe-friendly)
  app.get('/api/search', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      return res.redirect('https://www.google.com/webhp?igu=1');
    }
    return res.redirect(`https://www.google.com/search?igu=1&q=${encodeURIComponent(q)}`);
  });

  // Hardened SSRF-safe HTTP Proxy with navigation, fetch/XHR, history & SW shims
  app.all('/api/proxy', async (req, res) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const uaKey = typeof req.query.ua === 'string' && USER_AGENTS[req.query.ua] ? req.query.ua : 'ios';
    const method = ['GET', 'HEAD', 'POST'].includes(req.method.toUpperCase()) ? req.method.toUpperCase() : 'GET';

    if (!targetUrl) {
      return res.status(400).send('Missing url parameter');
    }

    const startTime = Date.now();
    try {
      const forwardHeaders: Record<string, string> = {
        'User-Agent': USER_AGENTS[uaKey],
        'Accept': req.headers.accept || 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      };
      let bodyToSend: string | undefined;
      if (method === 'POST') {
        const reqContentType = req.headers['content-type'] || '';
        if (reqContentType) forwardHeaders['Content-Type'] = String(reqContentType);
        if (req.body !== undefined) {
          bodyToSend = typeof req.body === 'string'
            ? req.body
            : reqContentType.includes('application/x-www-form-urlencoded')
            ? new URLSearchParams(req.body as Record<string, string>).toString()
            : JSON.stringify(req.body);
        }
      }

      const { response, finalUrl } = await safeFetchPublicUrl(targetUrl, forwardHeaders, 5, {
        method,
        body: bodyToSend,
      });

      const contentType = response.headers.get('content-type') || 'text/html';
      const parsedFinal = new URL(finalUrl);
      const origin = parsedFinal.origin;

      if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
        const arrayBuf = await response.arrayBuffer();
        res.setHeader('Content-Type', contentType);
        res.setHeader('X-Proxy-Latency-Ms', String(Date.now() - startTime));
        return res.status(response.status).send(Buffer.from(arrayBuf));
      }

      let html = await response.text();
      // Remove crossorigin attributes on module/stylesheet tags so base-href assets load cleanly
      html = html.replace(/\s+crossorigin(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi, '');

      const navHelperScript = `
<script>
(function() {
  var baseUrl = ${JSON.stringify(finalUrl)};
  var targetOrigin = ${JSON.stringify(origin)};
  var proxyPrefix = '/api/proxy?ua=' + encodeURIComponent(${JSON.stringify(uaKey)}) + '&url=';

  function toProxyUrl(inputUrl) {
    try {
      var resolved = new URL(inputUrl, baseUrl).toString();
      if ((resolved.startsWith('http://') || resolved.startsWith('https://')) && !resolved.includes('/api/proxy?')) {
        return proxyPrefix + encodeURIComponent(resolved);
      }
    } catch (_) {}
    return inputUrl;
  }

  // Prevent history.pushState/replaceState SecurityError when target paths differ from proxy origin
  if (window.history) {
    var origPush = window.history.pushState;
    var origReplace = window.history.replaceState;
    window.history.pushState = function(state, title, url) {
      try { return origPush.apply(window.history, arguments); } catch (_) {}
    };
    window.history.replaceState = function(state, title, url) {
      try { return origReplace.apply(window.history, arguments); } catch (_) {}
    };
  }

  // Neutralize service worker registration inside sandboxed proxy
  if (navigator.serviceWorker) {
    try {
      navigator.serviceWorker.register = function() { return Promise.resolve({}); };
    } catch (_) {}
  }

  // Rewrite relative or same-target-origin fetch() calls through /api/proxy
  if (window.fetch) {
    var origFetch = window.fetch;
    window.fetch = function(input, init) {
      try {
        if (typeof input === 'string') {
          if (input.startsWith('/') || input.startsWith(targetOrigin)) {
            input = toProxyUrl(input);
          }
        } else if (input && typeof input.url === 'string') {
          if (input.url.startsWith(window.location.origin + '/') || input.url.startsWith(targetOrigin)) {
            var rewritten = toProxyUrl(input.url.replace(window.location.origin, targetOrigin));
            input = new Request(rewritten, input);
          }
        }
      } catch (_) {}
      return origFetch.call(window, input, init);
    };
  }

  // Rewrite relative or same-target-origin XMLHttpRequest calls through /api/proxy
  if (window.XMLHttpRequest && window.XMLHttpRequest.prototype) {
    var origOpen = window.XMLHttpRequest.prototype.open;
    window.XMLHttpRequest.prototype.open = function(method, url) {
      try {
        if (typeof url === 'string' && (url.startsWith('/') || url.startsWith(targetOrigin))) {
          arguments[1] = toProxyUrl(url);
        }
      } catch (_) {}
      return origOpen.apply(this, arguments);
    };
  }

  document.addEventListener('click', function(e) {
    var el = e.target;
    while (el && el.tagName !== 'A') el = el.parentElement;
    if (!el) return;
    var href = el.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    try {
      var resolved = new URL(href, baseUrl).toString();
      if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
        e.preventDefault();
        window.parent.postMessage({ type: 'omnimobile-navigate', url: resolved }, '*');
      }
    } catch (_) {}
  }, true);

  document.addEventListener('submit', function(e) {
    var form = e.target;
    if (!form || !form.action) return;
    var method = (form.method || 'GET').toUpperCase();
    if (method !== 'GET') return;
    try {
      var actionUrl = new URL(form.getAttribute('action') || baseUrl, baseUrl);
      var formData = new FormData(form);
      formData.forEach(function(val, key) {
        if (typeof val === 'string') actionUrl.searchParams.set(key, val);
      });
      e.preventDefault();
      window.parent.postMessage({ type: 'omnimobile-navigate', url: actionUrl.toString() }, '*');
    } catch (_) {}
  }, true);
})();
</script>`;

      const injection = `<base href="${escapeHtml(origin)}/">${navHelperScript}`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (match) => `${match}${injection}`);
      } else {
        html = `${injection}${html}`;
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Proxy-Latency-Ms', String(Date.now() - startTime));
      res.status(response.status).send(html);
    } catch (err: any) {
      const safeMsg = escapeHtml(err?.message || 'Connection refused or restricted by target origin.');
      const safeUrl = escapeHtml(targetUrl);
      const isValidHttp = /^https?:\/\//i.test(targetUrl);

      res.status(502).setHeader('Content-Type', 'text/html; charset=utf-8').send(`
        <!doctype html>
        <html>
          <body style="font-family: system-ui, -apple-system, sans-serif; padding: 32px; text-align: center; background: #0f172a; color: #f8fafc; margin: 0;">
            <div style="max-width: 360px; margin: 40px auto; background: #1e293b; border: 1px solid #334155; border-radius: 20px; padding: 24px;">
              <h2 style="margin: 0 0 8px; font-size: 18px;">Unable to Load Page</h2>
              <p style="color: #94a3b8; font-size: 13px; line-height: 1.5; margin: 0;">${safeMsg}</p>
              <p style="color: #64748b; font-size: 11px; word-break: break-all; margin-top: 12px;">${safeUrl}</p>
              ${isValidHttp ? `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; margin-top: 18px; padding: 10px 18px; background: #6366f1; color: white; border-radius: 10px; text-decoration: none; font-size: 13px; font-weight: 600;">Open Directly in New Tab</a>` : ''}
            </div>
          </body>
        </html>
      `);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/android' });

  wss.on('connection', (ws) => {
    frontendClients.add(ws);
    ws.send(JSON.stringify({ type: 'runtime-status', status: runtimeState }));

    ws.on('message', (msg) => {
      if (upstreamSocket && upstreamSocket.readyState === WebSocket.OPEN) {
        upstreamSocket.send(msg);
      }
    });

    ws.on('close', () => {
      frontendClients.delete(ws);
    });
  });

  // Auto-connect if ANDROID_RUNTIME_WS_URL is configured
  if (process.env.ANDROID_RUNTIME_WS_URL) {
    connectUpstreamRuntime(process.env.ANDROID_RUNTIME_WS_URL).catch((err) => {
      console.warn('Initial ANDROID_RUNTIME_WS_URL connection failed:', err.message);
    });
  }

  const port = process.env.PORT || 3000;
  server.listen(Number(port), '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
  });
}

createServer();
