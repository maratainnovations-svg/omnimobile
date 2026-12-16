import { DeviceProfile, InstalledApp } from '../types';

export const DEVICE_PROFILES: DeviceProfile[] = [
  {
    id: 'iphone-16-pro',
    name: 'iPhone 16 Pro',
    platform: 'ios',
    osVersion: 'iOS 18.2',
    supportedOsVersions: ['iOS 18.2', 'iOS 18.1', 'iOS 18.0', 'iOS 17.7'],
    screenWidth: 393,
    screenHeight: 852,
    bezelWidth: 14,
    hasDynamicIsland: true,
    defaultScale: 0.9,
    category: 'phone'
  },
  {
    id: 'iphone-16',
    name: 'iPhone 16',
    platform: 'ios',
    osVersion: 'iOS 18.2',
    supportedOsVersions: ['iOS 18.2', 'iOS 18.1', 'iOS 18.0'],
    screenWidth: 393,
    screenHeight: 852,
    bezelWidth: 12,
    hasDynamicIsland: true,
    defaultScale: 0.9,
    category: 'phone'
  },
  {
    id: 'iphone-se',
    name: 'iPhone SE (3rd Gen)',
    platform: 'ios',
    osVersion: 'iOS 18.2',
    supportedOsVersions: ['iOS 18.2', 'iOS 18.0', 'iOS 17.7'],
    screenWidth: 375,
    screenHeight: 667,
    bezelWidth: 32,
    hasDynamicIsland: false,
    defaultScale: 0.95,
    category: 'phone'
  },
  {
    id: 'pixel-9-pro',
    name: 'Google Pixel 9 Pro',
    platform: 'android',
    osVersion: 'Android 15',
    supportedOsVersions: ['Android 15', 'Android 14'],
    screenWidth: 412,
    screenHeight: 915,
    bezelWidth: 10,
    hasPunchHole: true,
    defaultScale: 0.85,
    category: 'phone'
  },
  {
    id: 'galaxy-s25-ultra',
    name: 'Samsung Galaxy S25 Ultra',
    platform: 'android',
    osVersion: 'Android 15',
    supportedOsVersions: ['Android 15', 'Android 14'],
    screenWidth: 412,
    screenHeight: 915,
    bezelWidth: 8,
    hasPunchHole: true,
    defaultScale: 0.85,
    category: 'phone'
  },
  {
    id: 'ipad-air',
    name: 'iPad Air 13"',
    platform: 'ios',
    osVersion: 'iPadOS 18.2',
    supportedOsVersions: ['iPadOS 18.2', 'iPadOS 18.0', 'iPadOS 17.7'],
    screenWidth: 820,
    screenHeight: 1180,
    bezelWidth: 18,
    hasDynamicIsland: false,
    defaultScale: 0.65,
    category: 'tablet'
  }
];

export const DEFAULT_INSTALLED_APPS: InstalledApp[] = [
  {
    id: 'android-chrome',
    name: 'Chrome',
    packageName: 'com.android.chrome',
    version: '131.0.6778',
    size: '145 MB',
    platform: 'android',
    installDate: '2026-01-01',
    permissions: ['INTERNET', 'ACCESS_NETWORK_STATE', 'READ_EXTERNAL_STORAGE'],
    isSystem: true,
    category: 'browser'
  },
  {
    id: 'android-settings',
    name: 'Settings',
    packageName: 'com.android.settings',
    version: '15.0',
    size: 'System',
    platform: 'android',
    installDate: '2026-01-01',
    permissions: ['WRITE_SETTINGS'],
    isSystem: true,
    category: 'utilities'
  },
  {
    id: 'android-calculator',
    name: 'Calculator',
    packageName: 'com.google.android.calculator',
    version: '8.7',
    size: '12 MB',
    platform: 'android',
    installDate: '2026-01-01',
    permissions: [],
    isSystem: true,
    category: 'utilities'
  },
  {
    id: 'android-notes',
    name: 'Google Keep',
    packageName: 'com.google.android.keep',
    version: '5.24',
    size: '34 MB',
    platform: 'android',
    installDate: '2026-01-01',
    permissions: ['INTERNET', 'CAMERA'],
    isSystem: true,
    category: 'productivity'
  },
  {
    id: 'android-youtube',
    name: 'YouTube Web',
    packageName: 'com.google.android.youtube',
    version: '19.45',
    size: 'PWA',
    platform: 'android',
    installDate: '2026-01-01',
    permissions: ['INTERNET'],
    isSystem: true,
    isPwa: true,
    url: 'https://m.youtube.com',
    category: 'social'
  },
  {
    id: 'ios-safari',
    name: 'Safari',
    packageName: 'com.apple.mobilesafari',
    version: '18.2',
    size: 'System',
    platform: 'ios',
    installDate: '2026-01-01',
    permissions: ['INTERNET', 'LOCATION'],
    isSystem: true,
    category: 'browser'
  },
  {
    id: 'ios-settings',
    name: 'Settings',
    packageName: 'com.apple.Preferences',
    version: '18.2',
    size: 'System',
    platform: 'ios',
    installDate: '2026-01-01',
    permissions: [],
    isSystem: true,
    category: 'utilities'
  },
  {
    id: 'ios-messages',
    name: 'Messages',
    packageName: 'com.apple.MobileSMS',
    version: '18.2',
    size: 'System',
    platform: 'ios',
    installDate: '2026-01-01',
    permissions: ['CONTACTS', 'CAMERA'],
    isSystem: true,
    category: 'social'
  },
  {
    id: 'ios-photos',
    name: 'Photos',
    packageName: 'com.apple.mobileslideshow',
    version: '18.2',
    size: 'System',
    platform: 'ios',
    installDate: '2026-01-01',
    permissions: ['CAMERA', 'PHOTOS'],
    isSystem: true,
    category: 'utilities'
  },
  {
    id: 'ios-calculator',
    name: 'Calculator',
    packageName: 'com.apple.calculator',
    version: '18.2',
    size: 'System',
    platform: 'ios',
    installDate: '2026-01-01',
    permissions: [],
    isSystem: true,
    category: 'utilities'
  },
  {
    id: 'ios-notes',
    name: 'Notes',
    packageName: 'com.apple.mobilenotes',
    version: '18.2',
    size: 'System',
    platform: 'ios',
    installDate: '2026-01-01',
    permissions: [],
    isSystem: true,
    category: 'productivity'
  }
];

export const HOME_URL = 'https://en.wikipedia.org';

export const POPULAR_BOOKMARKS = [
  { name: 'Wikipedia', url: 'https://en.wikipedia.org', icon: '📚' },
  { name: 'Google', url: 'https://www.google.com', icon: '🔍' },
  { name: 'GitHub', url: 'https://github.com', icon: '💻' },
  { name: 'Hacker News', url: 'https://news.ycombinator.com', icon: '📰' },
  { name: 'MDN Docs', url: 'https://developer.mozilla.org', icon: '📖' },
  { name: 'Tailwind CSS', url: 'https://tailwindcss.com', icon: '🎨' }
];
