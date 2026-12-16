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
  Compass,
  MessageSquare,
  Image as ImageIcon,
  Calculator,
  Settings,
  FileText,
  ShoppingBag,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  RotateCw,
  Lock,
  X,
  Bell,
  Globe
} from 'lucide-react';

export const IosEmulator: React.FC = () => {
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
  } = useEmulator();

  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [showControlCenter, setShowControlCenter] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [dynamicIslandExpanded, setDynamicIslandExpanded] = useState(false);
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

  const iosApps = installedApps.filter(app => app.platform === 'ios');

  const frameWidth = settings.orientation === 'portrait' ? effectiveResolution.width : effectiveResolution.height;
  const frameHeight = settings.orientation === 'portrait' ? effectiveResolution.height : effectiveResolution.width;
  const isDark = settings.darkMode;
  const isOffline = settings.networkType === 'Offline';

  return (
    <EmulatorWorkspacePanels
      platform="ios"
      isLocked={deviceScreen === 'lock'}
      onToggleLock={() => {
        setShowControlCenter(false);
        setShowNotificationCenter(false);
        setDeviceScreen(deviceScreen === 'lock' ? 'home' : 'lock');
      }}
      onOpenSwitcher={() => {
        setShowControlCenter(false);
        setShowNotificationCenter(false);
        setDeviceScreen(deviceScreen === 'switcher' ? 'home' : 'switcher');
      }}
    >
      {/* Top Info Pill */}
      <div className="mb-3 flex items-center space-x-3 bg-slate-900 border border-slate-800 rounded-full px-4 py-1.5 text-xs shadow">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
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
            className="absolute -left-[18px] top-28 w-1.5 h-12 bg-slate-700 hover:bg-indigo-500 rounded-l-md cursor-pointer transition-colors"
          />
          <button
            onClick={() => triggerVolumeHud(-10)}
            title="Volume Down"
            className="absolute -left-[18px] top-44 w-1.5 h-12 bg-slate-700 hover:bg-indigo-500 rounded-l-md cursor-pointer transition-colors"
          />
          <button
            onClick={() => setDeviceScreen(deviceScreen === 'lock' ? 'home' : 'lock')}
            title="Power / Lock Button"
            className="absolute -right-[18px] top-36 w-1.5 h-16 bg-slate-700 hover:bg-indigo-500 rounded-r-md cursor-pointer transition-colors"
          />

          {/* Screen Container */}
          <div
            className={`relative overflow-hidden rounded-[42px] border border-slate-800 shadow-inner flex flex-col transition-colors ${
              isDark ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-900'
            }`}
            style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
          >

            {/* iOS Status Bar */}
            <div
              className={`h-11 px-6 flex items-center justify-between text-xs font-medium z-40 select-none shrink-0 ${
                deviceScreen === 'browser' || deviceScreen === 'settings' || deviceScreen === 'app'
                  ? isDark ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-900'
                  : 'text-white'
              }`}
            >
              <button
                onClick={() => {
                  setShowControlCenter(false);
                  setShowNotificationCenter(!showNotificationCenter);
                }}
                className="font-semibold hover:opacity-80"
                title="Open Notification Center"
              >
                {currentTime}
              </button>

              {/* Dynamic Island */}
              {currentDevice.hasDynamicIsland && (
                <div
                  onClick={() => setDynamicIslandExpanded(!dynamicIslandExpanded)}
                  className={`absolute left-1/2 -translate-x-1/2 top-2 bg-black rounded-full transition-all duration-300 cursor-pointer flex items-center justify-center text-white z-50 ${
                    dynamicIslandExpanded ? 'w-52 h-9 px-4 shadow-lg' : 'w-28 h-7'
                  }`}
                >
                  {dynamicIslandExpanded ? (
                    <div className="flex items-center justify-between w-full text-[11px]">
                      <span className="text-indigo-400 font-bold">{effectiveOsVersion}</span>
                      <span className="text-emerald-400">{settings.networkType}</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full px-2">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-900"></div>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={() => {
                  setShowNotificationCenter(false);
                  setShowControlCenter(!showControlCenter);
                }}
                className="flex items-center space-x-1.5 hover:opacity-80"
                title="Open Control Center"
              >
                <Signal className={`w-3.5 h-3.5 ${isOffline ? 'opacity-30' : ''}`} />
                {isOffline ? (
                  <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <span className="text-[10px] font-bold">
                    {settings.networkType === 'WiFi' ? <Wifi className="w-3.5 h-3.5" /> : settings.networkType}
                  </span>
                )}
                <div className="flex items-center space-x-0.5">
                  <span className="text-[10px] font-bold">{settings.batteryLevel}%</span>
                  {settings.isCharging ? (
                    <BatteryCharging className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Battery className={`w-4 h-4 ${settings.batteryLevel < 20 ? 'text-rose-400' : 'text-emerald-400'}`} />
                  )}
                </div>
              </button>
            </div>

            {/* Volume HUD */}
            {showVolumeHud && (
              <div className="absolute left-3 top-24 z-50 w-2 h-28 bg-slate-800/80 rounded-full overflow-hidden flex flex-col justify-end border border-white/10 backdrop-blur">
                <div className="bg-white w-full transition-all" style={{ height: `${volumeLevel}%` }} />
              </div>
            )}

            {/* Control Center Overlay */}
            {showControlCenter && (
              <div
                onClick={() => setShowControlCenter(false)}
                className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xl p-5 pt-14 flex flex-col justify-between text-white animate-fadeIn"
              >
                <div onClick={e => e.stopPropagation()} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300">Control Center</span>
                    <button onClick={() => setShowControlCenter(false)} className="p-1 rounded-full bg-white/10">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => updateSettings({ networkType: isOffline ? '5G' : 'Offline' })}
                      className={`p-4 rounded-2xl flex flex-col items-start space-y-2 ${isOffline ? 'bg-slate-800 text-slate-400' : 'bg-sky-600 text-white'}`}
                    >
                      <Wifi className="w-5 h-5" />
                      <span className="text-xs font-bold">{isOffline ? 'Airplane Mode' : settings.networkType}</span>
                    </button>
                    <button
                      onClick={() => updateSettings({ darkMode: !isDark })}
                      className={`p-4 rounded-2xl flex flex-col items-start space-y-2 ${isDark ? 'bg-indigo-600 text-white' : 'bg-amber-500 text-slate-950'}`}
                    >
                      {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                      <span className="text-xs font-bold">{isDark ? 'Dark Mode' : 'Light Mode'}</span>
                    </button>
                    <button
                      onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                      className="p-4 rounded-2xl bg-slate-800 flex flex-col items-start space-y-2"
                    >
                      {settings.soundEnabled ? <Volume2 className="w-5 h-5 text-emerald-400" /> : <VolumeX className="w-5 h-5 text-rose-400" />}
                      <span className="text-xs font-bold">{settings.soundEnabled ? 'Sound On' : 'Silent'}</span>
                    </button>
                    <button
                      onClick={() => updateSettings({ orientation: settings.orientation === 'portrait' ? 'landscape' : 'portrait' })}
                      className="p-4 rounded-2xl bg-slate-800 flex flex-col items-start space-y-2"
                    >
                      <RotateCw className="w-5 h-5 text-purple-400" />
                      <span className="text-xs font-bold capitalize">{settings.orientation}</span>
                    </button>
                  </div>

                  <div className="bg-slate-800/80 rounded-2xl p-3 space-y-2">
                    <div className="flex justify-between text-[11px] text-slate-300">
                      <span>Volume</span>
                      <span>{volumeLevel}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volumeLevel}
                      onChange={e => setVolumeLevel(Number(e.target.value))}
                      className="w-full accent-white"
                    />
                  </div>
                </div>
                <div className="text-center text-[11px] text-slate-400">Tap outside to close Control Center</div>
              </div>
            )}

            {/* Notification Center Overlay */}
            {showNotificationCenter && (
              <div
                onClick={() => setShowNotificationCenter(false)}
                className="absolute inset-0 z-50 bg-black/70 backdrop-blur-xl p-5 pt-14 flex flex-col justify-between text-white animate-fadeIn"
              >
                <div onClick={e => e.stopPropagation()} className="space-y-3 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold flex items-center space-x-1.5">
                      <Bell className="w-4 h-4 text-indigo-400" />
                      <span>Notifications</span>
                    </span>
                    <div className="flex items-center space-x-2">
                      {notifications.length > 0 && (
                        <button onClick={clearNotifications} className="text-[11px] text-slate-400 hover:text-white">Clear</button>
                      )}
                      <button onClick={() => setShowNotificationCenter(false)} className="p-1 rounded-full bg-white/10">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="text-center py-12 text-xs text-slate-400">No Older Notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="bg-white/10 border border-white/10 rounded-2xl p-3 space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-300">
                          <span className="font-bold uppercase">{n.appName}</span>
                          <div className="flex items-center space-x-2">
                            <span>{n.time}</span>
                            <button onClick={() => dismissNotification(n.id)}><X className="w-3 h-3" /></button>
                          </div>
                        </div>
                        <div className="text-xs font-bold">{n.title}</div>
                        <div className="text-[11px] text-slate-300">{n.body}</div>
                      </div>
                    ))
                  )}
                </div>
                <div className="text-center text-[11px] text-slate-400">Tap anywhere to close</div>
              </div>
            )}

            {/* SCREEN CONTENT MODES */}
            {deviceScreen === 'lock' && (
              <div
                onClick={() => setDeviceScreen('home')}
                className="flex-1 flex flex-col items-center justify-between py-10 px-6 bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-950 text-white cursor-pointer"
              >
                <div className="text-center space-y-1 pt-4">
                  <Lock className="w-5 h-5 mx-auto text-slate-300 mb-2" />
                  <div className="text-xs font-medium text-slate-300">
                    {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                  </div>
                  <div className="text-6xl font-thin tracking-tight">{currentTime}</div>
                </div>

                <div className="w-full space-y-2">
                  {notifications.slice(0, 2).map(n => (
                    <div key={n.id} className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 text-xs">
                      <div className="flex justify-between text-[10px] text-slate-300">
                        <span className="font-semibold">{n.appName}</span>
                        <span>{n.time}</span>
                      </div>
                      <div className="font-bold mt-0.5">{n.title}</div>
                      <div className="text-slate-300 text-[11px] truncate">{n.body}</div>
                    </div>
                  ))}
                </div>

                <div className="text-xs font-semibold text-white/80 animate-pulse">
                  Tap or swipe up to unlock
                </div>
              </div>
            )}

            {deviceScreen === 'browser' && (
              <EmbeddedMobileBrowser platform="ios" onCloseToHome={() => setDeviceScreen('home')} />
            )}

            {deviceScreen === 'settings' && (
              <InDeviceSettingsApp platform="ios" onClose={() => setDeviceScreen('home')} />
            )}

            {deviceScreen === 'app' && <AppRunnerModal />}

            {deviceScreen === 'switcher' && (
              <div className="flex-1 bg-slate-900/95 backdrop-blur-xl p-4 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs font-bold">App Switcher</span>
                  <button onClick={() => setDeviceScreen('home')} className="text-xs text-sky-400 font-semibold">Done</button>
                </div>
                {recentApps.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                    No recently opened apps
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
                        <div className="text-[10px] text-indigo-400 font-semibold">Tap to resume</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {deviceScreen === 'home' && (
              <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
                {/* Wallpaper adapts to Dark/Light mode */}
                <div
                  className={`absolute inset-0 z-0 transition-colors ${
                    isDark
                      ? 'bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-950'
                      : 'bg-gradient-to-b from-sky-400 via-indigo-400 to-purple-400'
                  }`}
                >
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
                </div>

                {/* App Icons Grid */}
                <div className="relative z-10 flex-1 px-6 pt-6 pb-4 overflow-y-auto">
                  <div className="grid grid-cols-4 gap-5">
                    {iosApps.map((app) => (
                      <div
                        key={app.id}
                        onClick={() => launchApp(app)}
                        className="group flex flex-col items-center space-y-1.5 cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-white/20 shadow-lg flex items-center justify-center text-white text-xl font-bold group-hover:scale-105 transition-transform overflow-hidden">
                          {app.icon ? (
                            <img src={app.icon} alt={app.name} className="w-full h-full object-cover" />
                          ) : app.isPwa ? (
                            <Globe className="w-7 h-7 text-cyan-300" />
                          ) : app.packageName.includes('safari') ? (
                            <Compass className="w-7 h-7 text-sky-400" />
                          ) : app.packageName.includes('Preferences') ? (
                            <Settings className="w-7 h-7 text-slate-300" />
                          ) : app.packageName.includes('MobileSMS') ? (
                            <MessageSquare className="w-7 h-7 text-emerald-400" />
                          ) : app.packageName.includes('slideshow') ? (
                            <ImageIcon className="w-7 h-7 text-amber-400" />
                          ) : app.packageName.includes('calculator') ? (
                            <Calculator className="w-7 h-7 text-orange-400" />
                          ) : app.packageName.includes('notes') ? (
                            <FileText className="w-7 h-7 text-yellow-400" />
                          ) : (
                            <span className="text-indigo-300">{app.name.charAt(0)}</span>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-white text-center tracking-tight drop-shadow truncate max-w-[64px]">
                          {app.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* iOS Dock */}
                <div className="relative z-10 px-5 pb-5">
                  <div className="bg-white/15 backdrop-blur-xl border border-white/20 rounded-3xl p-3 flex items-center justify-around shadow-2xl">
                    <button
                      onClick={() => setDeviceScreen('browser')}
                      className="w-12 h-12 rounded-2xl bg-sky-600 flex items-center justify-center text-white shadow hover:scale-105 transition-transform"
                      title="Safari"
                    >
                      <Compass className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => {
                        const msgApp = iosApps.find(a => a.packageName.includes('MobileSMS'));
                        if (msgApp) launchApp(msgApp);
                      }}
                      className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow hover:scale-105 transition-transform"
                      title="Messages"
                    >
                      <MessageSquare className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => setDeviceScreen('settings')}
                      className="w-12 h-12 rounded-2xl bg-slate-700 flex items-center justify-center text-white shadow hover:scale-105 transition-transform"
                      title="Settings"
                    >
                      <Settings className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => setActiveTab('apps')}
                      className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center text-white shadow hover:scale-105 transition-transform"
                      title="App Manager"
                    >
                      <ShoppingBag className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Home Indicator Bar */}
            <button
              onClick={() => {
                if (deviceScreen === 'lock') setDeviceScreen('home');
                else if (deviceScreen === 'home') setDeviceScreen('switcher');
                else setDeviceScreen('home');
              }}
              title="Home / App Switcher"
              className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/60 hover:bg-white rounded-full z-40 transition-colors cursor-pointer"
            />
          </div>
        </div>
      </div>
    </EmulatorWorkspacePanels>
  );
};
