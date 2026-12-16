export type OSPlatform = 'ios' | 'android';

export type ActiveTab = 'dashboard' | 'ios' | 'android' | 'apps' | 'browser' | 'settings' | 'devtools';

export type DeviceScreenMode = 'lock' | 'home' | 'browser' | 'settings' | 'app' | 'switcher';

export interface DeviceProfile {
  id: string;
  name: string;
  platform: OSPlatform;
  osVersion: string;
  supportedOsVersions: string[];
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
  storedId?: string;
  name: string;
  packageName: string;
  version: string;
  versionCode?: number;
  minSdkVersion?: string;
  targetSdkVersion?: string;
  size: string;
  sha256?: string;
  icon?: string | null;
  platform: OSPlatform;
  installDate: string;
  permissions: string[];
  activities?: string[];
  isSplitApk?: boolean;
  splits?: string[];
  parsedBinaryManifest?: boolean;
  isSystem?: boolean;
  isPwa?: boolean;
  category: 'productivity' | 'social' | 'games' | 'utilities' | 'browser';
  url?: string;
}

export interface BrowserTab {
  id: string;
  url: string;
  loadedUrl: string;
  title: string;
  favicon?: string;
  isLoading: boolean;
  history: string[];
  historyIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  userAgentMode: 'ios' | 'android' | 'desktop';
  embedMode: 'auto' | 'direct' | 'proxy';
  useDirectEmbed: boolean;
  reloadNonce: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  source: 'emulator' | 'browser' | 'apk' | 'system' | 'runtime';
}

export interface NetworkRequestLog {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status: number | string;
  latencyMs: number;
  userAgent: string;
}

export interface RuntimeStatus {
  mode: 'simulated' | 'remote';
  connected: boolean;
  endpoint: string | null;
  lastHeartbeat: string | null;
  capabilities: string[];
}

export interface EmulatorSettings {
  deviceModelId: string;
  osVersionOverride: string | null;
  customWidth: number | null;
  customHeight: number | null;
  orientation: 'portrait' | 'landscape';
  batteryLevel: number;
  isCharging: boolean;
  networkType: '5G' | '4G' | 'WiFi' | 'Offline';
  darkMode: boolean;
  displayScale: number;
  soundEnabled: boolean;
  developerMode: boolean;
  touchSimulation: boolean;
}
