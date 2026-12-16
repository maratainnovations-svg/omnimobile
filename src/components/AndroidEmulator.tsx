import React, { useState, useEffect } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { AppRunnerModal } from './AppRunnerModal';
import { EmbeddedMobileBrowser } from './EmbeddedMobileBrowser';
import { InDeviceSettingsApp } from './InDeviceSettingsApp';
import { EmulatorWorkspacePanels } from './EmulatorWorkspacePanels';
import {
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  Signal,
  Globe,
  Calculator,
  FileText,
  PlaySquare,
  Grid,
  Settings,
  ChevronLeft,
  Circle,
  Square,
  Moon,
  Sun,
  RotateCw,
  Volume2,
  VolumeX,
  Lock,
  X,
  Bell
} from 'lucide-react';

export const AndroidEmulator: React.FC = () => {
  const {
    currentDevice,
    effectiveOsVersion,
    effectiveResolution,
    settings,
    updateSettings,
    installedApps,
    launchApp,
    recentApps,
    closeRecentApp,
    deviceScreen,
    setDeviceScreen,
    setActiveTab,
    notifications,
    dismissNotification,
    clearNotifications,
    openUrlInDevice,
  } = useEmulator();

  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [showQuickSettings, setShowQuickSettings] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [volumeLevel, setVolumeLevel] = useState(75);
  const [showVolumeHud, setShowVolumeHud] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const triggerVolumeHud = (delta: number) => {
    setVolumeLevel(prev => Math.max(0, Math.min(100, prev + delta)));
    setShowVolumeHud(true);
    setTimeout(() => setShowVolumeHud(false), 1600);
  };

  const androidApps = installedApps.filter(app => app.platform === 'android');

  const frameWidth = settings.orientation === 'portrait' ? effectiveResolution.width : effectiveResolution.height;
  const frameHeight = settings.orientation === 'portrait' ? effectiveResolution.height : effectiveResolution.width;
  const isDark = settings.darkMode;
  const isOffline = settings.networkType === 'Offline';

  return (
    <EmulatorWorkspacePanels
      platform="android"
      isLocked={deviceScreen === 'lock'}
      onToggleLock={() => {
        setShowQuickSettings(false);
        setDeviceScreen(deviceScreen === 'lock' ? 'home' : 'lock');
      }}
      onOpenSwitcher={() => {
        setShowQuickSettings(false);
        setDeviceScreen(deviceScreen === 'switcher' ? 'home' : 'switcher');
      }}
    >
      {/* Top Info Pill */}
      <div className="mb-3 flex items-center space-x-3 bg-slate-900 border border-slate-800 rounded-full px-4 py-1.5 text-xs shadow">
        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
        <span className="font-semibold text-white">{currentDevice.name}</span>
        <span className="text-slate-400">•</span>
        <span className="text-indigo-300 font-medium">{effectiveOsVersion}</span>
        <span className="text-slate-400">•</span>
        <span className="text-slate-400 font-mono">{frameWidth}×{frameHeight}</span>
      </div>

      {/* Scaled Outer Smartphone Frame */}
      <div
        className="origin-top transition-transform duration-300"
        style={{
          transform: `scale(${settings.displayScale})`,
          marginBottom: `${(settings.displayScale - 1) * frameHeight}px`,
        }}
      >
        <div className="relative p-3 bg-slate-900 rounded-[54px] shadow-2xl border-4 border-slate-800 flex items-center justify-center">

          {/* Interactive Hardware Buttons */}
          <button
            onClick={() => triggerVolumeHud(10)}
            title="Volume Up"
            className="absolute -right-[18px] top-28 w-1.5 h-12 bg-slate-700 hover:bg-indigo-500 rounded-r-md cursor-pointer transition-colors"
          />
          <button
            onClick={() => triggerVolumeHud(-10)}
            title="Volume Down"
            className="absolute -right-[18px] top-44 w-1.5 h-12 bg-slate-700 hover:bg-indigo-500 rounded-r-md cursor-pointer transition-colors"
          />
          <button
            onClick={() => setDeviceScreen(deviceScreen === 'lock' ? 'home' : 'lock')}
            title="Power / Lock Button"
            className="absolute -right-[18px] top-60 w-1.5 h-14 bg-slate-700 hover:bg-indigo-500 rounded-r-md cursor-pointer transition-colors"
          />

          {/* Screen Container */}
          <div
            className={`relative overflow-hidden rounded-[42px] border border-slate-800 shadow-inner flex flex-col transition-colors ${
              isDark ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-900'
            }`}
            style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
          >

            {/* Android Status Bar (Click to open Quick Settings & Notification Shade) */}
            <div
              onClick={() => setShowQuickSettings(!showQuickSettings)}
              title="Tap to open Quick Settings & Notifications"
              className={`h-10 px-6 flex items-center justify-between text-xs font-semibold z-40 select-none shrink-0 cursor-pointer ${
                deviceScreen === 'browser' || deviceScreen === 'settings' || deviceScreen === 'app'
                  ? isDark ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-900'
                  : 'text-white'
              }`}
            >
              <span>{currentTime}</span>

              {currentDevice.hasPunchHole && (
                <div className="absolute left-1/2 -translate-x-1/2 top-2.5 w-3.5 h-3.5 bg-black rounded-full border border-slate-800"></div>
              )}

              <div className="flex items-center space-x-2">
                <Signal className={`w-3.5 h-3.5 ${isOffline ? 'opacity-30' : ''}`} />
                {isOffline ? (
                  <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                ) : settings.networkType === 'WiFi' ? (
                  <Wifi className="w-3.5 h-3.5" />
                ) : (
                  <span className="text-[10px] font-bold">{settings.networkType}</span>
                )}
                <span className="text-[10px]">{settings.batteryLevel}%</span>
                {settings.isCharging ? (
                  <BatteryCharging className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Battery className={`w-4 h-4 ${settings.batteryLevel < 20 ? 'text-rose-400' : 'text-emerald-400'}`} />
                )}
              </div>
            </div>

            {/* Volume HUD */}
            {showVolumeHud && (
              <div className="absolute right-3 top-24 z-50 w-2 h-28 bg-slate-800/80 rounded-full overflow-hidden flex flex-col justify-end border border-white/10 backdrop-blur">
                <div className="bg-indigo-400 w-full transition-all" style={{ height: `${volumeLevel}%` }} />
              </div>
            )}

            {/* Quick Settings & Notification Shade */}
            {showQuickSettings && (
              <div
                onClick={() => setShowQuickSettings(false)}
                className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-xl p-5 pt-12 flex flex-col justify-between text-white animate-fadeIn"
              >
                <div onClick={e => e.stopPropagation()} className="space-y-4 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300">Quick Settings</span>
                    <button onClick={() => setShowQuickSettings(false)} className="p-1 rounded-full bg-slate-800">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Material You Quick Tiles */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => updateSettings({ networkType: isOffline ? '5G' : 'Offline' })}
                      className={`p-3.5 rounded-3xl flex items-center space-x-2.5 text-left ${isOffline ? 'bg-slate-800 text-slate-400' : 'bg-indigo-500 text-white'}`}
                    >
                      <Wifi className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Internet</div>
                        <div className="text-[10px] opacity-80">{settings.networkType}</div>
                      </div>
                    </button>

                    <button
                      onClick={() => updateSettings({ darkMode: !isDark })}
                      className={`p-3.5 rounded-3xl flex items-center space-x-2.5 text-left ${isDark ? 'bg-indigo-500 text-white' : 'bg-amber-400 text-slate-950'}`}
                    >
                      {isDark ? <Moon className="w-4 h-4 shrink-0" /> : <Sun className="w-4 h-4 shrink-0" />}
                      <div>
                        <div className="text-xs font-bold">Dark Theme</div>
                        <div className="text-[10px] opacity-80">{isDark ? 'On' : 'Off'}</div>
                      </div>
                    </button>

                    <button
                      onClick={() => updateSettings({ orientation: settings.orientation === 'portrait' ? 'landscape' : 'portrait' })}
                      className="p-3.5 rounded-3xl bg-slate-800 flex items-center space-x-2.5 text-left"
                    >
                      <RotateCw className="w-4 h-4 text-indigo-300 shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Orientation</div>
                        <div className="text-[10px] text-slate-400 capitalize">{settings.orientation}</div>
                      </div>
                    </button>

                    <button
                      onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                      className="p-3.5 rounded-3xl bg-slate-800 flex items-center space-x-2.5 text-left"
                    >
                      {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <VolumeX className="w-4 h-4 text-rose-400 shrink-0" />}
                      <div>
                        <div className="text-xs font-bold">Sound</div>
                        <div className="text-[10px] text-slate-400">{settings.soundEnabled ? 'Ring' : 'Muted'}</div>
                      </div>
                    </button>
                  </div>

                  {/* Notifications */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold flex items-center space-x-1.5">
                        <Bell className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Notifications ({notifications.length})</span>
                      </span>
                      {notifications.length > 0 && (
                        <button onClick={clearNotifications} className="text-[10px] text-indigo-400">Clear all</button>
                      )}
                    </div>
                    {notifications.map(n => (
                      <div key={n.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-xs space-y-0.5">
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span className="font-semibold text-indigo-300">{n.appName}</span>
                          <button onClick={() => dismissNotification(n.id)}><X className="w-3 h-3" /></button>
                        </div>
                        <div className="font-bold">{n.title}</div>
                        <div className="text-slate-400 text-[11px]">{n.body}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-center text-[11px] text-slate-500">Tap bottom to collapse shade</div>
              </div>
            )}

            {/* SCREEN CONTENT MODES */}
            {deviceScreen === 'lock' && (
              <div
                onClick={() => setDeviceScreen('home')}
                className="flex-1 flex flex-col items-center justify-between py-12 px-6 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white cursor-pointer"
              >
                <div className="text-center space-y-2 pt-4">
                  <div className="text-5xl font-light tracking-tight">{currentTime}</div>
                  <div className="text-xs text-indigo-200">
                    {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </div>
                </div>

                <div className="w-full space-y-2">
                  {notifications.slice(0, 2).map(n => (
                    <div key={n.id} className="bg-slate-900/70 border border-slate-700/60 rounded-2xl p-3 text-xs">
                      <div className="font-bold text-indigo-300 text-[10px]">{n.appName}</div>
                      <div className="font-semibold">{n.title}</div>
                      <div className="text-slate-400 text-[11px] truncate">{n.body}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col items-center space-y-2 text-xs text-slate-300">
                  <Lock className="w-5 h-5 animate-pulse" />
                  <span>Tap to unlock Pixel</span>
                </div>
              </div>
            )}

            {deviceScreen === 'browser' && (
              <EmbeddedMobileBrowser platform="android" onCloseToHome={() => setDeviceScreen('home')} />
            )}

            {deviceScreen === 'settings' && (
              <InDeviceSettingsApp platform="android" onClose={() => setDeviceScreen('home')} />
            )}

            {deviceScreen === 'app' && <AppRunnerModal />}

            {deviceScreen === 'switcher' && (
              <div className="flex-1 bg-slate-900/95 p-4 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs font-bold">Recent Apps</span>
                  <button onClick={() => setDeviceScreen('home')} className="text-xs text-indigo-400 font-semibold">Close</button>
                </div>
                {recentApps.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                    No recent items
                  </div>
                ) : (
                  <div className="flex-1 flex space-x-3 overflow-x-auto items-center px-2">
                    {recentApps.map(app => (
                      <div
                        key={app.id}
                        onClick={() => launchApp(app)}
                        className="w-44 h-64 shrink-0 bg-slate-800 border border-slate-700 rounded-3xl p-4 flex flex-col justify-between cursor-pointer hover:border-indigo-500 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold truncate">{app.name}</span>
                          <button
                            onClick={(e) => { e.stopPropagation(); closeRecentApp(app.id); }}
                            className="p-1 rounded-full bg-rose-500/20 text-rose-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">{app.packageName}</div>
                        <div className="text-[10px] text-indigo-400 font-semibold">Tap to open</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {deviceScreen === 'home' && (
              <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
                {/* Material You Background */}
                <div
                  className={`absolute inset-0 z-0 transition-colors ${
                    isDark
                      ? 'bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-900'
                      : 'bg-gradient-to-br from-indigo-200 via-sky-100 to-teal-100'
                  }`}
                />

                <div className="relative z-10 flex-1 px-5 pt-4 pb-3 flex flex-col justify-between overflow-y-auto">
                  {/* Interactive Google Search Bar */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!searchText.trim()) return;
                      openUrlInDevice(searchText, 'android');
                      setSearchText('');
                    }}
                    className={`backdrop-blur border rounded-full px-4 py-2.5 flex items-center space-x-2.5 shadow-lg my-1 ${
                      isDark ? 'bg-slate-900/90 border-slate-800 text-white' : 'bg-white/90 border-slate-200 text-slate-900'
                    }`}
                  >
                    <span className="text-indigo-500 font-bold text-sm">G</span>
                    <input
                      type="text"
                      value={searchText}
                      onChange={e => setSearchText(e.target.value)}
                      placeholder="Search web or enter URL"
                      className="text-xs bg-transparent flex-1 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="p-1 rounded-full text-indigo-400 hover:bg-indigo-500/20 transition-colors"
                      title="Search"
                    >
                      <Globe className="w-4 h-4" />
                    </button>
                  </form>

                  {/* App Grid */}
                  <div className="grid grid-cols-4 gap-5 py-4">
                    {androidApps.map((app) => (
                      <div
                        key={app.id}
                        onClick={() => launchApp(app)}
                        className="group flex flex-col items-center space-y-1.5 cursor-pointer"
                      >
                        <div className={`w-14 h-14 rounded-3xl border shadow-lg flex items-center justify-center text-xl font-bold group-hover:scale-105 transition-transform overflow-hidden ${
                          isDark ? 'bg-indigo-950 border-indigo-500/30 text-white' : 'bg-white border-indigo-200 text-slate-900'
                        }`}>
                          {app.icon ? (
                            <img src={app.icon} alt={app.name} className="w-full h-full object-cover" />
                          ) : app.packageName.includes('chrome') ? (
                            <Globe className="w-7 h-7 text-sky-400" />
                          ) : app.packageName.includes('settings') ? (
                            <Settings className="w-7 h-7 text-slate-400" />
                          ) : app.packageName.includes('calculator') ? (
                            <Calculator className="w-7 h-7 text-indigo-400" />
                          ) : app.packageName.includes('keep') ? (
                            <FileText className="w-7 h-7 text-amber-400" />
                          ) : app.packageName.includes('youtube') ? (
                            <PlaySquare className="w-7 h-7 text-rose-500" />
                          ) : (
                            <span className="text-indigo-400">{app.name.charAt(0)}</span>
                          )}
                        </div>
                        <span className={`text-[11px] font-medium text-center tracking-tight truncate max-w-[64px] ${
                          isDark ? 'text-slate-200' : 'text-slate-900'
                        }`}>
                          {app.name}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Android Dock */}
                  <div className={`backdrop-blur-xl border rounded-3xl p-2.5 flex items-center justify-around shadow-xl ${
                    isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white/75 border-slate-200'
                  }`}>
                    <button
                      onClick={() => setDeviceScreen('browser')}
                      className="w-12 h-12 rounded-2xl bg-sky-600/20 text-sky-400 flex items-center justify-center hover:scale-105 transition-transform"
                      title="Chrome"
                    >
                      <Globe className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => setActiveTab('apps')}
                      className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center hover:scale-105 transition-transform"
                      title="APK Installer"
                    >
                      <Grid className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => setDeviceScreen('settings')}
                      className="w-12 h-12 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center hover:scale-105 transition-transform"
                      title="Settings"
                    >
                      <Settings className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Android Navigation Bar (Working Back, Home, Overview) */}
            <div className={`h-10 backdrop-blur flex items-center justify-around z-40 select-none shrink-0 border-t ${
              isDark ? 'bg-slate-950/90 border-slate-900 text-slate-400' : 'bg-slate-100/90 border-slate-200 text-slate-600'
            }`}>
              <button
                onClick={() => setDeviceScreen('home')}
                className="p-2 hover:text-indigo-400"
                title="Back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setDeviceScreen('home')}
                className="p-2 hover:text-indigo-400"
                title="Home"
              >
                <Circle className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeviceScreen(deviceScreen === 'switcher' ? 'home' : 'switcher')}
                className="p-2 hover:text-indigo-400"
                title="Recent Apps"
              >
                <Square className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </EmulatorWorkspacePanels>
  );
};
