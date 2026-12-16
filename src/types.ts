export type OSPlatform = 'ios' | 'android';

export type ActiveTab = 'dashboard' | 'ios' | 'android' | 'apps' | 'browser' | 'settings' | 'devtools';

export interface DeviceProfile {
  id: string;
  name: string;
  platform: OSPlatform;
  osVersion: string;
  screenWidth: number;
  screenHeight: number;
  bezelWidth: number;
  hasDynamicIsland?: boolean;
  hasPunchHole?: boolean;
  defaultScale: number;
  category: 'phone' | 'tablet';
}

export interface InstalledApp {
  id: string;
  name: string;
  packageName: string;
  version: string;
  size: string;
  icon?: string | null;
  platform: OSPlatform;
  installDate: string;
  permissions: string[];
  isSystem?: boolean;
  category: 'productivity' | 'social' | 'games' | 'utilities' | 'browser';
  url?: string; // For web apps / PWAs
}

export interface BrowserTab {
  id: string;
  url: string;
  title: string;
  favicon?: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  source: 'emulator' | 'browser' | 'apk' | 'system';
}

export interface EmulatorSettings {
  deviceModelId: string;
  orientation: 'portrait' | 'landscape';
  batteryLevel: number;
  isCharging: boolean;
  networkType: '5G' | '4G' | 'WiFi' | 'Offline';
  darkMode: boolean;
  displayScale: number;
  soundEnabled: boolean;
  developerMode: boolean;
}
