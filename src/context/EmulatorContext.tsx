import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  ActiveTab,
  OSPlatform,
  DeviceProfile,
  InstalledApp,
  BrowserTab,
  LogEntry,
  EmulatorSettings,
  DeviceScreenMode,
  NetworkRequestLog,
  RuntimeStatus
} from '../types';
import { DEVICE_PROFILES, DEFAULT_INSTALLED_APPS, HOME_URL } from '../utils/mockData';

interface EmulatorContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeOS: OSPlatform;
  setActiveOS: (os: OSPlatform) => void;
  deviceScreen: DeviceScreenMode;
  setDeviceScreen: (mode: DeviceScreenMode) => void;
  settings: EmulatorSettings;
  updateSettings: (newSettings: Partial<EmulatorSettings>) => void;
  devices: DeviceProfile[];
  currentDevice: DeviceProfile;
  effectiveOsVersion: string;
  effectiveResolution: { width: number; height: number };
  installedApps: InstalledApp[];
  installApp: (app: InstalledApp) => void;
  uninstallApp: (appId: string) => Promise<void>;
  installPwaApp: (url: string, name?: string, platform?: OSPlatform) => void;
  browserTabs: BrowserTab[];
  activeBrowserTabId: string;
  createBrowserTab: (url?: string) => void;
  closeBrowserTab: (id: string) => void;
  updateBrowserTab: (id: string, updates: Partial<BrowserTab>) => void;
  setActiveBrowserTabId: (id: string) => void;
  navigateTab: (tabId: string, rawUrl: string) => void;
  markTabLoaded: (tabId: string) => void;
  goBackTab: (tabId: string) => void;
  goForwardTab: (tabId: string) => void;
  refreshTab: (tabId: string) => void;
  homeTab: (tabId: string) => void;
  openUrlInDevice: (url: string, platform?: OSPlatform) => void;
  logs: LogEntry[];
  addLog: (level: LogEntry['level'], message: string, source: LogEntry['source']) => void;
  clearLogs: () => void;
  networkLogs: NetworkRequestLog[];
  recordNetworkLog: (entry: Omit<NetworkRequestLog, 'id' | 'timestamp'>) => void;
  clearNetworkLogs: () => void;
  runningApp: InstalledApp | null;
  launchApp: (app: InstalledApp) => void;
  setRunningApp: (app: InstalledApp | null) => void;
  recentApps: InstalledApp[];
  closeRecentApp: (appId: string) => void;
  notifications: Array<{ id: string; title: string; body: string; time: string; appName: string }>;
  addNotification: (title: string, body: string, appName: string) => void;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
  runtimeStatus: RuntimeStatus;
  refreshRuntimeStatus: () => Promise<void>;
  connectRemoteRuntime: (endpoint: string) => Promise<{ ok: boolean; error?: string }>;
  disconnectRemoteRuntime: () => Promise<void>;
  fps: number;
}

const EmulatorContext = createContext<EmulatorContextType | undefined>(undefined);

function upgradeGoogleIguUrl(rawHttpUrl: string): string {
  try {
    const u = new URL(rawHttpUrl);
    if ((u.hostname === 'google.com' || u.hostname === 'www.google.com') && !u.searchParams.has('igu')) {
      if (u.pathname === '/' || u.pathname === '/webhp') {
        u.pathname = '/webhp';
        u.searchParams.set('igu', '1');
        return u.toString();
      }
      if (u.pathname === '/search') {
        u.searchParams.set('igu', '1');
        return u.toString();
      }
    }
  } catch { /* ignore */ }
  return rawHttpUrl;
}

function normalizeInputUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return HOME_URL;
  if (trimmed.startsWith('home://')) {
    return trimmed;
  }
  if (trimmed.startsWith('search://')) {
    const q = trimmed.slice('search://'.length).trim();
    return q
      ? `https://www.google.com/search?igu=1&q=${encodeURIComponent(q)}`
      : 'https://www.google.com/webhp?igu=1';
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return upgradeGoogleIguUrl(trimmed);
  }
  if ((trimmed.includes('.') || trimmed.startsWith('localhost')) && !trimmed.includes(' ')) {
    return upgradeGoogleIguUrl(`https://${trimmed}`);
  }
  return `https://www.google.com/search?igu=1&q=${encodeURIComponent(trimmed)}`;
}

function isGoogleDomain(hostname: string): boolean {
  return hostname === 'google.com' || hostname.endsWith('.google.com');
}

export function formatDisplayUrl(url: string): string {
  if (!url || url.startsWith('home://')) return '';
  if (url.startsWith('search://')) return url.slice('search://'.length);
  try {
    const u = new URL(url);
    if (isGoogleDomain(u.hostname) && u.pathname === '/search' && u.searchParams.has('q')) {
      return u.searchParams.get('q') || url;
    }
    if (isGoogleDomain(u.hostname) && u.pathname === '/webhp') {
      return 'https://www.google.com';
    }
  } catch { /* ignore */ }
  return url;
}

function isInstantDirectUrl(url: string): boolean {
  if (url.startsWith('home://')) return true;
  try {
    const u = new URL(url);
    return isGoogleDomain(u.hostname) && u.searchParams.get('igu') === '1';
  } catch {
    return false;
  }
}

function getTabTitle(url: string): string {
  if (url === HOME_URL || url.startsWith('home://')) {
    return 'Start Page';
  }
  if (url.startsWith('search://')) {
    return `Google: ${url.slice('search://'.length)}`;
  }
  try {
    const u = new URL(url);
    if (isGoogleDomain(u.hostname) && u.pathname === '/search' && u.searchParams.get('q')) {
      return `${u.searchParams.get('q')} - Google Search`;
    }
    if (isGoogleDomain(u.hostname) && u.pathname === '/webhp') {
      return 'Google';
    }
    return u.hostname.replace(/^www\./, '') || url;
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0] || url;
  }
}

export const EmulatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<ActiveTab>('dashboard');
  const [activeOS, setActiveOS] = useState<OSPlatform>('ios');
  const [deviceScreen, setDeviceScreen] = useState<DeviceScreenMode>('home');
  const [fps, setFps] = useState<number>(60);

  const [settings, setSettings] = useState<EmulatorSettings>({
    deviceModelId: 'iphone-16-pro',
    osVersionOverride: null,
    customWidth: null,
    customHeight: null,
    orientation: 'portrait',
    batteryLevel: 92,
    isCharging: true,
    networkType: '5G',
    darkMode: true,
    displayScale: 0.9,
    soundEnabled: true,
    developerMode: true,
    touchSimulation: true,
  });

  const [installedApps, setInstalledApps] = useState<InstalledApp[]>(() => {
    const saved = localStorage.getItem('omnimobile_apps_v2');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* fallback */ }
    }
    return DEFAULT_INSTALLED_APPS;
  });

  useEffect(() => {
    localStorage.setItem('omnimobile_apps_v2', JSON.stringify(installedApps));
  }, [installedApps]);

  const [browserTabs, setBrowserTabs] = useState<BrowserTab[]>([
    {
      id: 'tab-1',
      url: HOME_URL,
      loadedUrl: HOME_URL,
      title: 'Start Page',
      isLoading: false,
      history: [HOME_URL],
      historyIndex: 0,
      canGoBack: false,
      canGoForward: false,
      userAgentMode: 'ios',
      embedMode: 'auto',
      useDirectEmbed: true,
      reloadNonce: 0,
    }
  ]);
  const [activeBrowserTabId, setActiveBrowserTabId] = useState<string>('tab-1');

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'log-init',
      timestamp: new Date().toLocaleTimeString(),
      level: 'success',
      message: 'OmniMobile Emulator Workstation initialized.',
      source: 'system'
    }
  ]);

  const [networkLogs, setNetworkLogs] = useState<NetworkRequestLog[]>([]);
  const [runningApp, setRunningApp] = useState<InstalledApp | null>(null);
  const [recentApps, setRecentApps] = useState<InstalledApp[]>([]);

  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; body: string; time: string; appName: string }>>([
    {
      id: 'notif-1',
      title: 'System Ready',
      body: 'Embedded Safari/Chrome & APK inspector loaded.',
      time: 'Just now',
      appName: 'OmniMobile OS'
    }
  ]);

  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>({
    mode: 'simulated',
    connected: false,
    endpoint: null,
    lastHeartbeat: null,
    capabilities: ['manifest-axml-parser', 'split-apk-inspector', 'http-mobile-proxy', 'pwa-sandbox']
  });

  const addLog = useCallback((level: LogEntry['level'], message: string, source: LogEntry['source']) => {
    const newEntry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString(),
      level,
      message,
      source
    };
    setLogs(prev => [newEntry, ...prev.slice(0, 199)]);
  }, []);

  const clearLogs = () => setLogs([]);

  const recordNetworkLog = useCallback((entry: Omit<NetworkRequestLog, 'id' | 'timestamp'>) => {
    setNetworkLogs(prev => [
      {
        ...entry,
        id: `net-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 99)
    ]);
  }, []);

  const clearNetworkLogs = () => setNetworkLogs([]);

  // Real FPS monitor
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      frames++;
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const refreshRuntimeStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/runtime/status');
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        setRuntimeStatus(data);
      }
    } catch { /* ignore */ }
  }, []);

  // Connect WebSocket for real-time runtime status
  useEffect(() => {
    refreshRuntimeStatus();
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(`${proto}//${window.location.host}/ws/android`);
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'runtime-status' && msg.status) {
            setRuntimeStatus(msg.status);
          }
        } catch { /* ignore */ }
      };
    } catch { /* fallback to HTTP status */ }

    return () => {
      if (ws) ws.close();
    };
  }, [refreshRuntimeStatus]);

  const connectRemoteRuntime = async (endpoint: string) => {
    try {
      const res = await fetch('/api/runtime/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint })
      });
      const data = await res.json();
      if (data.status) setRuntimeStatus(data.status);
      if (!res.ok) {
        addLog('error', data.error || 'Failed to connect remote Android runtime.', 'runtime');
        return { ok: false, error: data.error };
      }
      addLog('success', `Connected to remote Android VM runtime at ${endpoint}`, 'runtime');
      return { ok: true };
    } catch (err: any) {
      addLog('error', err.message || 'Connection error', 'runtime');
      return { ok: false, error: err.message };
    }
  };

  const disconnectRemoteRuntime = async () => {
    try {
      const res = await fetch('/api/runtime/disconnect', { method: 'POST' });
      const data = await res.json();
      if (data.status) setRuntimeStatus(data.status);
      addLog('info', 'Disconnected remote Android VM runtime.', 'runtime');
    } catch { /* ignore */ }
  };

  const currentDevice = DEVICE_PROFILES.find(d => d.id === settings.deviceModelId) || DEVICE_PROFILES[0];
  const effectiveOsVersion = settings.osVersionOverride && currentDevice.supportedOsVersions.includes(settings.osVersionOverride)
    ? settings.osVersionOverride
    : currentDevice.osVersion;

  const effectiveResolution = {
    width: settings.customWidth && settings.customWidth >= 280 ? settings.customWidth : currentDevice.screenWidth,
    height: settings.customHeight && settings.customHeight >= 480 ? settings.customHeight : currentDevice.screenHeight,
  };

  const setActiveTab = (tab: ActiveTab) => {
    setActiveTabState(tab);
    if (tab === 'ios') {
      setActiveOS('ios');
      if (currentDevice.platform !== 'ios') {
        const defaultIos = DEVICE_PROFILES.find(d => d.platform === 'ios')!;
        setSettings(prev => ({
          ...prev,
          deviceModelId: defaultIos.id,
          osVersionOverride: null,
          customWidth: null,
          customHeight: null,
          displayScale: defaultIos.defaultScale,
        }));
      }
    } else if (tab === 'android') {
      setActiveOS('android');
      if (currentDevice.platform !== 'android') {
        const defaultAndroid = DEVICE_PROFILES.find(d => d.platform === 'android')!;
        setSettings(prev => ({
          ...prev,
          deviceModelId: defaultAndroid.id,
          osVersionOverride: null,
          customWidth: null,
          customHeight: null,
          displayScale: defaultAndroid.defaultScale,
        }));
      }
    }
  };

  const updateSettings = (newSettings: Partial<EmulatorSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.deviceModelId && newSettings.deviceModelId !== prev.deviceModelId) {
        const newDev = DEVICE_PROFILES.find(d => d.id === newSettings.deviceModelId);
        if (newDev) {
          setActiveOS(newDev.platform);
          updated.osVersionOverride = null;
          updated.customWidth = null;
          updated.customHeight = null;
          if (newSettings.displayScale === undefined) {
            updated.displayScale = newDev.defaultScale;
          }
        }
      }
      return updated;
    });
  };

  const addNotification = (title: string, body: string, appName: string) => {
    const notif = {
      id: `notif-${Date.now()}`,
      title,
      body,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      appName
    };
    setNotifications(prev => [notif, ...prev.slice(0, 7)]);
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearNotifications = () => setNotifications([]);

  const installApp = (app: InstalledApp) => {
    setInstalledApps(prev => [app, ...prev]);
    addLog('success', `Installed ${app.name} (${app.packageName})`, 'apk');
    addNotification('App Installed', `${app.name} added to home screen.`, app.name);
  };

  const uninstallApp = async (appId: string) => {
    const app = installedApps.find(a => a.id === appId);
    if (!app || app.isSystem) {
      if (app?.isSystem) addLog('warn', `Cannot uninstall system app: ${app.name}`, 'system');
      return;
    }
    if (app.storedId) {
      try {
        await fetch(`/api/apks/${encodeURIComponent(app.storedId)}`, { method: 'DELETE' });
      } catch { /* ignore */ }
    }
    setInstalledApps(prev => prev.filter(a => a.id !== appId));
    setRecentApps(prev => prev.filter(a => a.id !== appId));
    if (runningApp?.id === appId) {
      setRunningApp(null);
      setDeviceScreen('home');
    }
    addLog('info', `Uninstalled ${app.name}`, 'system');
  };

  const installPwaApp = (url: string, name?: string, platform: OSPlatform = activeOS) => {
    let hostname = 'Web App';
    try {
      hostname = new URL(url).hostname.replace(/^www\./, '');
    } catch { /* ignore */ }
    const appName = name || hostname.split('.')[0].charAt(0).toUpperCase() + hostname.split('.')[0].slice(1);
    const pwaApp: InstalledApp = {
      id: `pwa-${Date.now()}`,
      name: appName,
      packageName: `pwa.${hostname.replace(/[^a-z0-9]/gi, '.')}`,
      version: 'PWA 1.0',
      size: 'Web Clip',
      platform,
      installDate: new Date().toISOString().split('T')[0],
      permissions: ['INTERNET'],
      isPwa: true,
      url,
      category: 'browser'
    };
    installApp(pwaApp);
  };

  const loadingTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const clearTabSafetyTimer = useCallback((tabId: string) => {
    const existing = loadingTimersRef.current[tabId];
    if (existing) {
      clearTimeout(existing);
      delete loadingTimersRef.current[tabId];
    }
  }, []);

  const scheduleTabSafetyTimer = useCallback((tabId: string) => {
    clearTabSafetyTimer(tabId);
    loadingTimersRef.current[tabId] = setTimeout(() => {
      setBrowserTabs(prev => prev.map(t => (t.id === tabId ? { ...t, isLoading: false } : t)));
      delete loadingTimersRef.current[tabId];
    }, 6000);
  }, [clearTabSafetyTimer]);

  const markTabLoaded = useCallback((tabId: string) => {
    clearTabSafetyTimer(tabId);
    setBrowserTabs(prev => prev.map(t => (t.id === tabId && t.isLoading ? { ...t, isLoading: false } : t)));
  }, [clearTabSafetyTimer]);

  const probeEmbedMode = useCallback(async (tabId: string, targetUrl: string) => {
    if (isInstantDirectUrl(targetUrl)) {
      setBrowserTabs(prev =>
        prev.map(t =>
          t.id === tabId && t.url === targetUrl
            ? { ...t, loadedUrl: targetUrl, useDirectEmbed: true }
            : t
        )
      );
      scheduleTabSafetyTimer(tabId);
      if (!targetUrl.startsWith('home://')) {
        recordNetworkLog({
          method: 'GET',
          url: targetUrl,
          status: '200 (Direct)',
          latencyMs: 0,
          userAgent: activeOS,
        });
      }
      return;
    }

    const start = Date.now();
    try {
      const res = await fetch(`/api/check-embed?url=${encodeURIComponent(targetUrl)}`);
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        // Static-only hosting (e.g. Cloudflare Workers SPA assets without Node backend):
        // Use direct iframe embed rather than /api/proxy (which would serve index.html recursively).
        setBrowserTabs(prev =>
          prev.map(t =>
            t.id === tabId && t.url === targetUrl
              ? { ...t, loadedUrl: targetUrl, useDirectEmbed: true }
              : t
          )
        );
        scheduleTabSafetyTimer(tabId);
        return;
      }
      const data = await res.json();
      const canDirect = Boolean(data.embeddable);
      setBrowserTabs(prev =>
        prev.map(t =>
          t.id === tabId && t.url === targetUrl
            ? { ...t, loadedUrl: targetUrl, useDirectEmbed: canDirect }
            : t
        )
      );
      scheduleTabSafetyTimer(tabId);
      recordNetworkLog({
        method: 'GET',
        url: targetUrl,
        status: canDirect ? '200 (Direct)' : '200 (Proxied)',
        latencyMs: Date.now() - start,
        userAgent: activeOS,
      });
    } catch {
      setBrowserTabs(prev =>
        prev.map(t =>
          t.id === tabId && t.url === targetUrl
            ? { ...t, loadedUrl: targetUrl, useDirectEmbed: true }
            : t
        )
      );
      scheduleTabSafetyTimer(tabId);
    }
  }, [activeOS, recordNetworkLog, scheduleTabSafetyTimer]);

  const createBrowserTab = (url = HOME_URL) => {
    const normalized = normalizeInputUrl(url);
    const instant = isInstantDirectUrl(normalized);
    const id = `tab-${Date.now()}`;
    const newTab: BrowserTab = {
      id,
      url: normalized,
      loadedUrl: instant ? normalized : HOME_URL,
      title: getTabTitle(normalized),
      isLoading: normalized !== HOME_URL,
      history: [normalized],
      historyIndex: 0,
      canGoBack: false,
      canGoForward: false,
      userAgentMode: activeOS,
      embedMode: 'auto',
      useDirectEmbed: true,
      reloadNonce: 0,
    };
    setBrowserTabs(prev => [...prev, newTab]);
    setActiveBrowserTabId(id);
    probeEmbedMode(id, normalized);
  };

  const closeBrowserTab = (id: string) => {
    if (browserTabs.length <= 1) return;
    clearTabSafetyTimer(id);
    setBrowserTabs(prev => {
      const filtered = prev.filter(t => t.id !== id);
      if (activeBrowserTabId === id && filtered.length > 0) {
        setActiveBrowserTabId(filtered[filtered.length - 1].id);
      }
      return filtered;
    });
  };

  const updateBrowserTab = (id: string, updates: Partial<BrowserTab>) => {
    setBrowserTabs(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const navigateTab = useCallback((tabId: string, rawUrl: string) => {
    const target = normalizeInputUrl(rawUrl);
    const instant = isInstantDirectUrl(target);
    setBrowserTabs(prev => prev.map(t => {
      if (t.id !== tabId) return t;
      const truncated = t.history.slice(0, t.historyIndex + 1);
      const nextHistory = truncated[truncated.length - 1] === target ? truncated : [...truncated, target];
      const nextIndex = nextHistory.length - 1;
      return {
        ...t,
        url: target,
        loadedUrl: instant ? target : t.loadedUrl,
        useDirectEmbed: instant ? true : t.useDirectEmbed,
        title: getTabTitle(target),
        isLoading: true,
        history: nextHistory,
        historyIndex: nextIndex,
        canGoBack: nextIndex > 0,
        canGoForward: false,
      };
    }));
    addLog('info', `Navigating to ${target}`, 'browser');
    if (settings.networkType === 'Offline') {
      clearTabSafetyTimer(tabId);
      recordNetworkLog({
        method: 'GET',
        url: target,
        status: 'ERR_INTERNET_DISCONNECTED',
        latencyMs: 0,
        userAgent: activeOS,
      });
      setBrowserTabs(prev => prev.map(t => t.id === tabId ? { ...t, loadedUrl: target, isLoading: false } : t));
      return;
    }
    probeEmbedMode(tabId, target);
  }, [activeOS, addLog, clearTabSafetyTimer, probeEmbedMode, recordNetworkLog, settings.networkType]);

  const goBackTab = (tabId: string) => {
    let targetToProbe: string | null = null;
    setBrowserTabs(prev => prev.map(t => {
      if (t.id !== tabId || t.historyIndex <= 0) return t;
      const nextIndex = t.historyIndex - 1;
      const target = t.history[nextIndex];
      targetToProbe = target;
      const instant = isInstantDirectUrl(target);
      return {
        ...t,
        url: target,
        loadedUrl: instant ? target : t.loadedUrl,
        useDirectEmbed: instant ? true : t.useDirectEmbed,
        title: getTabTitle(target),
        historyIndex: nextIndex,
        canGoBack: nextIndex > 0,
        canGoForward: nextIndex < t.history.length - 1,
        isLoading: true,
      };
    }));
    if (targetToProbe) probeEmbedMode(tabId, targetToProbe);
  };

  const goForwardTab = (tabId: string) => {
    let targetToProbe: string | null = null;
    setBrowserTabs(prev => prev.map(t => {
      if (t.id !== tabId || t.historyIndex >= t.history.length - 1) return t;
      const nextIndex = t.historyIndex + 1;
      const target = t.history[nextIndex];
      targetToProbe = target;
      const instant = isInstantDirectUrl(target);
      return {
        ...t,
        url: target,
        loadedUrl: instant ? target : t.loadedUrl,
        useDirectEmbed: instant ? true : t.useDirectEmbed,
        title: getTabTitle(target),
        historyIndex: nextIndex,
        canGoBack: nextIndex > 0,
        canGoForward: nextIndex < t.history.length - 1,
        isLoading: true,
      };
    }));
    if (targetToProbe) probeEmbedMode(tabId, targetToProbe);
  };

  const refreshTab = (tabId: string) => {
    setBrowserTabs(prev => prev.map(t => t.id === tabId ? { ...t, isLoading: true, reloadNonce: t.reloadNonce + 1 } : t));
    scheduleTabSafetyTimer(tabId);
  };

  const homeTab = (tabId: string) => {
    navigateTab(tabId, HOME_URL);
  };

  const openUrlInDevice = (url: string, platform: OSPlatform = activeOS) => {
    setActiveTab(platform);
    setDeviceScreen('browser');
    navigateTab(activeBrowserTabId, url);
  };

  const launchApp = (app: InstalledApp) => {
    setRecentApps(prev => [app, ...prev.filter(a => a.id !== app.id)].slice(0, 8));
    if (app.category === 'browser' && !app.isPwa) {
      setRunningApp(null);
      setDeviceScreen('browser');
      return;
    }
    if (app.isPwa && app.url) {
      setRunningApp(null);
      setDeviceScreen('browser');
      navigateTab(activeBrowserTabId, app.url);
      return;
    }
    if (app.packageName === 'com.apple.Preferences' || app.packageName === 'com.android.settings') {
      setRunningApp(null);
      setDeviceScreen('settings');
      return;
    }
    setRunningApp(app);
    setDeviceScreen('app');
    addLog('info', `Launched ${app.name} (${app.packageName})`, 'emulator');
  };

  const closeRecentApp = (appId: string) => {
    setRecentApps(prev => prev.filter(a => a.id !== appId));
    if (runningApp?.id === appId) {
      setRunningApp(null);
      setDeviceScreen('home');
    }
  };

  return (
    <EmulatorContext.Provider value={{
      activeTab,
      setActiveTab,
      activeOS,
      setActiveOS,
      deviceScreen,
      setDeviceScreen,
      settings,
      updateSettings,
      devices: DEVICE_PROFILES,
      currentDevice,
      effectiveOsVersion,
      effectiveResolution,
      installedApps,
      installApp,
      uninstallApp,
      installPwaApp,
      browserTabs,
      activeBrowserTabId,
      createBrowserTab,
      closeBrowserTab,
      updateBrowserTab,
      setActiveBrowserTabId,
      navigateTab,
      markTabLoaded,
      goBackTab,
      goForwardTab,
      refreshTab,
      homeTab,
      openUrlInDevice,
      logs,
      addLog,
      clearLogs,
      networkLogs,
      recordNetworkLog,
      clearNetworkLogs,
      runningApp,
      launchApp,
      setRunningApp,
      recentApps,
      closeRecentApp,
      notifications,
      addNotification,
      dismissNotification,
      clearNotifications,
      runtimeStatus,
      refreshRuntimeStatus,
      connectRemoteRuntime,
      disconnectRemoteRuntime,
      fps,
    }}>
      {children}
    </EmulatorContext.Provider>
  );
};

export const useEmulator = () => {
  const context = useContext(EmulatorContext);
  if (!context) {
    throw new Error('useEmulator must be used within an EmulatorProvider');
  }
  return context;
};
