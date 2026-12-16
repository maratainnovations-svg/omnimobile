import React, { createContext, useContext, useState, useEffect } from 'react';
import { ActiveTab, OSPlatform, DeviceProfile, InstalledApp, BrowserTab, LogEntry, EmulatorSettings } from '../types';
import { DEVICE_PROFILES, DEFAULT_INSTALLED_APPS } from '../utils/mockData';

interface EmulatorContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeOS: OSPlatform;
  setActiveOS: (os: OSPlatform) => void;
  settings: EmulatorSettings;
  updateSettings: (newSettings: Partial<EmulatorSettings>) => void;
  devices: DeviceProfile[];
  currentDevice: DeviceProfile;
  installedApps: InstalledApp[];
  installApp: (app: InstalledApp) => void;
  uninstallApp: (appId: string) => void;
  browserTabs: BrowserTab[];
  activeBrowserTabId: string;
  createBrowserTab: (url?: string) => void;
  closeBrowserTab: (id: string) => void;
  updateBrowserTab: (id: string, updates: Partial<BrowserTab>) => void;
  setActiveBrowserTabId: (id: string) => void;
  logs: LogEntry[];
  addLog: (level: LogEntry['level'], message: string, source: LogEntry['source']) => void;
  clearLogs: () => void;
  runningApp: InstalledApp | null;
  setRunningApp: (app: InstalledApp | null) => void;
  notifications: Array<{ id: string; title: string; body: string; time: string; appName: string }>;
  addNotification: (title: string, body: string, appName: string) => void;
  dismissNotification: (id: string) => void;
}

const EmulatorContext = createContext<EmulatorContextType | undefined>(undefined);

export const EmulatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [activeOS, setActiveOS] = useState<OSPlatform>('ios');

  const [settings, setSettings] = useState<EmulatorSettings>({
    deviceModelId: 'iphone-16-pro',
    orientation: 'portrait',
    batteryLevel: 92,
    isCharging: true,
    networkType: '5G',
    darkMode: true,
    displayScale: 1.0,
    soundEnabled: true,
    developerMode: true,
  });

  const [installedApps, setInstalledApps] = useState<InstalledApp[]>(() => {
    const saved = localStorage.getItem('omnimobile_apps');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* fallback */ }
    }
    return DEFAULT_INSTALLED_APPS;
  });

  useEffect(() => {
    localStorage.setItem('omnimobile_apps', JSON.stringify(installedApps));
  }, [installedApps]);

  const [browserTabs, setBrowserTabs] = useState<BrowserTab[]>([
    {
      id: 'tab-1',
      url: 'https://www.google.com',
      title: 'Google',
      isLoading: false,
      canGoBack: false,
      canGoForward: false,
    }
  ]);
  const [activeBrowserTabId, setActiveBrowserTabId] = useState<string>('tab-1');

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'log-1',
      timestamp: new Date().toLocaleTimeString(),
      level: 'success',
      message: 'OmniMobile Emulator Runtime initialized successfully.',
      source: 'system'
    }
  ]);

  const [runningApp, setRunningApp] = useState<InstalledApp | null>(null);

  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; body: string; time: string; appName: string }>>([
    {
      id: 'notif-1',
      title: 'System Ready',
      body: 'Virtual mobile environments loaded.',
      time: 'Just now',
      appName: 'OmniMobile OS'
    }
  ]);

  const currentDevice = DEVICE_PROFILES.find(d => d.id === settings.deviceModelId) || DEVICE_PROFILES[0];

  const updateSettings = (newSettings: Partial<EmulatorSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.deviceModelId) {
        const newDev = DEVICE_PROFILES.find(d => d.id === newSettings.deviceModelId);
        if (newDev) {
          setActiveOS(newDev.platform);
        }
      }
      return updated;
    });
    addLog('info', `Updated device configuration settings.`, 'system');
  };

  const installApp = (app: InstalledApp) => {
    setInstalledApps(prev => [app, ...prev]);
    addLog('success', `Successfully installed application: ${app.name} (${app.packageName})`, 'apk');
    addNotification('App Installed', `${app.name} is now ready on your home screen.`, app.name);
  };

  const uninstallApp = (appId: string) => {
    const app = installedApps.find(a => a.id === appId);
    if (app?.isSystem) {
      addLog('warn', `Cannot uninstall system application: ${app.name}`, 'system');
      return;
    }
    setInstalledApps(prev => prev.filter(a => a.id !== appId));
    if (runningApp?.id === appId) setRunningApp(null);
    if (app) {
      addLog('info', `Uninstalled application: ${app.name}`, 'system');
    }
  };

  const createBrowserTab = (url = 'https://www.google.com') => {
    const newTab: BrowserTab = {
      id: `tab-${Date.now()}`,
      url,
      title: 'New Tab',
      isLoading: false,
      canGoBack: false,
      canGoForward: false,
    };
    setBrowserTabs(prev => [...prev, newTab]);
    setActiveBrowserTabId(newTab.id);
  };

  const closeBrowserTab = (id: string) => {
    if (browserTabs.length <= 1) return;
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

  const addLog = (level: LogEntry['level'], message: string, source: LogEntry['source']) => {
    const newEntry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString(),
      level,
      message,
      source
    };
    setLogs(prev => [newEntry, ...prev.slice(0, 150)]);
  };

  const clearLogs = () => setLogs([]);

  const addNotification = (title: string, body: string, appName: string) => {
    const notif = {
      id: `notif-${Date.now()}`,
      title,
      body,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      appName
    };
    setNotifications(prev => [notif, ...prev.slice(0, 5)]);
    addLog('info', `Notification [${appName}]: ${title}`, 'system');
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <EmulatorContext.Provider value={{
      activeTab,
      setActiveTab,
      activeOS,
      setActiveOS,
      settings,
      updateSettings,
      devices: DEVICE_PROFILES,
      currentDevice,
      installedApps,
      installApp,
      uninstallApp,
      browserTabs,
      activeBrowserTabId,
      createBrowserTab,
      closeBrowserTab,
      updateBrowserTab,
      setActiveBrowserTabId,
      logs,
      addLog,
      clearLogs,
      runningApp,
      setRunningApp,
      notifications,
      addNotification,
      dismissNotification,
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
