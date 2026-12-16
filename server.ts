import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // API Routes
  app.post('/api/parse-apk', async (req, res) => {
    try {
      const { fileData, fileName } = req.body;
      if (!fileData) {
        return res.status(400).json({ error: 'No APK file data provided' });
      }

      const buffer = Buffer.from(fileData, 'base64');
      const zip = new JSZip();
      const content = await zip.loadAsync(buffer);

      const hasManifest = Object.keys(content.files).some(filename => filename.includes('AndroidManifest.xml'));
      if (!hasManifest) {
        return res.status(400).json({ error: 'Invalid APK: AndroidManifest.xml not found.' });
      }

      const fileNames = Object.keys(content.files);
      const iconFiles = fileNames.filter(name => 
        (name.includes('res/drawable') || name.includes('res/mipmap') || name.includes('res/ic_')) && 
        (name.endsWith('.png') || name.endsWith('.webp') || name.endsWith('.jpg'))
      );

      let iconBase64 = null;
      if (iconFiles.length > 0) {
        const iconEntry = content.files[iconFiles[0]];
        if (iconEntry) {
          const iconBuffer = await iconEntry.async('nodebuffer');
          iconBase64 = `data:image/png;base64,${iconBuffer.toString('base64')}`;
        }
      }

      const baseName = fileName.replace(/\.[^/.]+$/, '');
      const appName = baseName.split(/[-_]/).map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

      res.json({
        success: true,
        packageName: `com.omnimobile.${baseName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        versionName: '1.0.0',
        versionCode: 1,
        appName: appName || 'Uploaded App',
        size: `${(buffer.length / (1024 * 1024)).toFixed(2)} MB`,
        icon: iconBase64,
        permissions: [
          'android.permission.INTERNET',
          'android.permission.ACCESS_NETWORK_STATE',
          'android.permission.WRITE_EXTERNAL_STORAGE',
          'android.permission.CAMERA'
        ]
      });
    } catch (error: any) {
      console.error('APK parsing error:', error);
      res.status(500).json({ error: error.message || 'Failed to parse APK file' });
    }
  });

  // Robust Proxy endpoint for web browser to bypass CORS & X-Frame-Options
  app.get('/api/proxy', async (req, res) => {
    const targetUrl = req.query.url as string;
    if (!targetUrl) {
      return res.status(400).send('Missing url parameter');
    }
    try {
      const parsedUrl = new URL(targetUrl);
      const origin = parsedUrl.origin;

      const fetch = (await import('node-fetch')).default || global.fetch;
      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5'
        }
      });
      let html = await response.text();

      // Inject base tag so relative links resolve correctly against target site origin
      if (html.includes('<head>')) {
        html = html.replace('<head>', `<head><base href="${origin}/">`);
      } else if (html.includes('<HEAD>')) {
        html = html.replace('<HEAD>', `<HEAD><base href="${origin}/">`);
      } else {
        html = `<base href="${origin}/">${html}`;
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (err: any) {
      res.status(500).send(`
        <html>
          <body style="font-family: system-ui; padding: 40px; text-align: center; background: #0f172a; color: #f8fafc;">
            <h2>Unable to load page</h2>
            <p style="color: #94a3b8; font-size: 14px; margin-top: 8px;">${err.message || 'Connection refused or restricted by target origin.'}</p>
            <a href="${targetUrl}" target="_blank" style="display: inline-block; margin-top: 24px; padding: 12px 24px; background: #6366f1; color: white; border-radius: 12px; text-decoration: none; font-weight: bold;">Open in New Browser Tab</a>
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

  const port = process.env.PORT || 3000;
  app.listen(Number(port), '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
  });
}

createServer();
