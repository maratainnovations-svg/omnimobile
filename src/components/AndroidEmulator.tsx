import React, { useState, useEffect } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { AppRunnerModal } from './AppRunnerModal';
import { EmbeddedMobileBrowser } from './EmbeddedMobileBrowser';
import { InDeviceSettingsApp } from './InDeviceSettingsApp';
import { EmulatorWorkspacePanels } from './EmulatorWorkspacePanels';
import {
  AndroidAppIcon,
  AndroidBatterySvg,
  AndroidSignalTriangleSvg,
  GoogleGLogoSvg,
} from './MobileOsIcons';
import {
  Wifi,
  WifiOff,
  ChevronLeft,
  Circle,
  Square,
  Moon,
  Sun,
  RotateCw,
  Volume2,
  VolumeX,
  X,
  Bell,
  Fingerprint,
  CloudSun,
  Globe,
  Camera,
} from 'lucide-react';

const ANDROID_WALLPAPER_DARK = '/src/assets/images/android_dark_wallpaper_1797448118916.jpg';
const ANDROID_WALLPAPER_LIGHT = '/src/assets/images/android_light_wallpaper_1797448117241.jpg';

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

  const [now, setNow] = useState(() => new Date());
  const [showQuickSettings, setShowQuickSettings] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [volumeLevel, setVolumeLevel] = useState(75);
  const [showVolumeHud, setShowVolumeHud] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const shortDate = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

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

  // Differentiate Samsung Galaxy S25 Ultra (One UI 7) vs Google Pixel 9 Pro (Material You)
  const isSamsung = currentDevice.id === 'galaxy-s25-ultra';

  const outerRadius = isSamsung ? 'rounded-[20px]' : 'rounded-[48px]';
  const innerRadius = isSamsung ? 'rounded-[13px]' : 'rounded-[38px]';
  const bezelPad = isSamsung ? 'p-[7px]' : 'p-[10px]';
  const chassisGradient = isSamsung
    ? 'linear-gradient(145deg, #575861 0%, #26272b 45%, #17171a 75%, #44454d 100%)'
    : 'linear-gradient(145deg, #4b5059 0%, #23262c 50%, #3a3e47 100%)';

  const wallpaperSrc = isDark ? ANDROID_WALLPAPER_DARK : ANDROID_WALLPAPER_LIGHT;

  const chromeApp = androidApps.find(a => a.packageName.includes('chrome'));
  const settingsApp = androidApps.find(a => a.packageName.includes('settings'));
  const keepApp = androidApps.find(a => a.packageName.includes('keep'));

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
      {/* Clean unboxed device metadata */}
      <div className="mb-3 flex items-center gap-2 text-xs text-slate-400 tabular-nums">
        <span className="font-semibold text-slate-100">{currentDevice.name}</span>
        <span aria-hidden="true">·</span>
        <span className="text-indigo-300 font-medium">
          {effectiveOsVersion} {isSamsung ? '(One UI 7)' : '(Pixel)'}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono">{frameWidth}×{frameHeight}</span>
      </div>

      {/* Scaled Outer Hardware Frame */}
      <div
        className="origin-top transition-transform duration-300"
        style={{
          transform: `scale(${settings.displayScale})`,
          marginBottom: `${(settings.displayScale - 1) * frameHeight}px`,
        }}
      >
        <div
          className={`relative ${bezelPad} ${outerRadius} flex items-center justify-center shadow-[0_30px_80px_rgba(0,0,0,0.72),inset_0_1px_1px_rgba(255,255,255,0.28)] border border-white/15`}
          style={{ background: chassisGradient }}
        >
          {/* Authentic Hardware Button Layout:
              Samsung puts Volume above Power; Google Pixel puts Power above Volume */}
          {isSamsung ? (
            <>
              <button
                onClick={() => triggerVolumeHud(10)}
                title="Volume Up"
                className="absolute -right-[4px] top-28 w-[4px] h-10 bg-zinc-500 hover:bg-indigo-400 rounded-r-sm cursor-pointer transition-colors"
              />
              <button
                onClick={() => triggerVolumeHud(-10)}
                title="Volume Down"
                className="absolute -right-[4px] top-[154px] w-[4px] h-10 bg-zinc-500 hover:bg-indigo-400 rounded-r-sm cursor-pointer transition-colors"
              />
              <button
                onClick={() => setDeviceScreen(deviceScreen === 'lock' ? 'home' : 'lock')}
                title="Side Key (Lock / Unlock)"
                className="absolute -right-[4px] top-56 w-[4px] h-14 bg-zinc-500 hover:bg-indigo-400 rounded-r-sm cursor-pointer transition-colors"
              />
            </>
          ) : (
            <>
              <button
                onClick={() => setDeviceScreen(deviceScreen === 'lock' ? 'home' : 'lock')}
                title="Power Button (Lock / Unlock)"
                className="absolute -right-[4px] top-28 w-[4px] h-11 bg-zinc-500 hover:bg-indigo-400 rounded-r-sm cursor-pointer transition-colors"
              />
              <button
                onClick={() => triggerVolumeHud(10)}
                title="Volume Up"
                className="absolute -right-[4px] top-44 w-[4px] h-10 bg-zinc-500 hover:bg-indigo-400 rounded-r-sm cursor-pointer transition-colors"
              />
              <button
                onClick={() => triggerVolumeHud(-10)}
                title="Volume Down"
                className="absolute -right-[4px] top-[218px] w-[4px] h-10 bg-zinc-500 hover:bg-indigo-400 rounded-r-sm cursor-pointer transition-colors"
              />
            </>
          )}

          {/* Inner Screen Glass Border */}
          <div className={`bg-black p-[2px] ${isSamsung ? 'rounded-[15px]' : 'rounded-[40px]'}`}>
            <div
              className={`relative overflow-hidden ${innerRadius} flex flex-col transition-colors ${
                isDark ? 'bg-black text-white' : 'bg-white text-slate-900'
              }`}
              style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
            >
              {/* Status Bar */}
              <div
                onClick={() => setShowQuickSettings(!showQuickSettings)}
                title="Tap to open Quick Settings & Notifications"
                className={`h-10 px-5 flex items-center justify-between text-[12px] font-semibold z-40 select-none shrink-0 cursor-pointer ${
                  deviceScreen === 'browser' || deviceScreen === 'settings' || deviceScreen === 'app'
                    ? isDark
                      ? 'bg-slate-950 text-white'
                      : 'bg-white text-slate-900'
                    : deviceScreen === 'lock' || isDark
                    ? 'text-white'
                    : 'text-slate-900'
                }`}
              >
                <span className="tabular-nums">{currentTime}</span>

                {/* Infinity-O / Pixel Punch-Hole Camera */}
                {currentDevice.hasPunchHole && (
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 top-2.5 bg-black rounded-full border border-white/10 flex items-center justify-center ${
                      isSamsung ? 'w-[12px] h-[12px]' : 'w-[14px] h-[14px]'
                    }`}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-[#0c1d3d]" />
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <AndroidSignalTriangleSvg offline={isOffline} />
                  {isOffline ? (
                    <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                  ) : settings.networkType === 'WiFi' ? (
                    <Wifi className="w-3.5 h-3.5" />
                  ) : (
                    <span className="text-[10px] font-bold">{settings.networkType}</span>
                  )}
                  <AndroidBatterySvg
                    level={settings.batteryLevel}
                    charging={settings.isCharging}
                    isSamsung={isSamsung}
                  />
                </div>
              </div>

              {/* Volume HUD */}
              {showVolumeHud && (
                <div className="absolute right-3 top-24 z-50 w-2.5 h-32 bg-black/55 rounded-full overflow-hidden flex flex-col justify-end border border-white/20 backdrop-blur-xl">
                  <div className="bg-indigo-400 w-full transition-all rounded-full" style={{ height: `${volumeLevel}%` }} />
                </div>
              )}

              {/* Quick Settings Shade (One UI 7 vs Pixel Material You) */}
              {showQuickSettings && (
                <div
                  onClick={() => setShowQuickSettings(false)}
                  className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-2xl p-5 pt-12 flex flex-col justify-between text-white animate-fadeIn"
                >
                  <div onClick={e => e.stopPropagation()} className="space-y-4 overflow-y-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white/80">
                        {isSamsung ? 'One UI Quick Panel' : 'Quick Settings'}
                      </span>
                      <button
                        onClick={() => setShowQuickSettings(false)}
                        className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quick Tiles */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => updateSettings({ networkType: isOffline ? '5G' : 'Offline' })}
                        className={`p-3.5 flex items-center space-x-2.5 text-left transition-colors ${
                          isSamsung ? 'rounded-2xl' : 'rounded-full'
                        } ${isOffline ? 'bg-white/10 text-slate-400' : isSamsung ? 'bg-[#3E7BFF] text-white' : 'bg-[#A8C7FA] text-[#062E6F]'}`}
                      >
                        {isOffline ? <WifiOff className="w-4 h-4 shrink-0" /> : <Wifi className="w-4 h-4 shrink-0" />}
                        <div>
                          <div className="text-xs font-bold">Internet</div>
                          <div className="text-[10px] opacity-80">{settings.networkType}</div>
                        </div>
                      </button>

                      <button
                        onClick={() => updateSettings({ darkMode: !isDark })}
                        className={`p-3.5 flex items-center space-x-2.5 text-left transition-colors ${
                          isSamsung ? 'rounded-2xl' : 'rounded-full'
                        } ${isDark ? (isSamsung ? 'bg-[#3E7BFF] text-white' : 'bg-[#A8C7FA] text-[#062E6F]') : 'bg-amber-300 text-slate-950'}`}
                      >
                        {isDark ? <Moon className="w-4 h-4 shrink-0" /> : <Sun className="w-4 h-4 shrink-0" />}
                        <div>
                          <div className="text-xs font-bold">Dark theme</div>
                          <div className="text-[10px] opacity-80">{isDark ? 'On' : 'Off'}</div>
                        </div>
                      </button>

                      <button
                        onClick={() =>
                          updateSettings({
                            orientation: settings.orientation === 'portrait' ? 'landscape' : 'portrait',
                          })
                        }
                        className={`p-3.5 bg-white/10 flex items-center space-x-2.5 text-left ${
                          isSamsung ? 'rounded-2xl' : 'rounded-full'
                        }`}
                      >
                        <RotateCw className="w-4 h-4 text-sky-300 shrink-0" />
                        <div>
                          <div className="text-xs font-bold">Auto-rotate</div>
                          <div className="text-[10px] text-white/60 capitalize">{settings.orientation}</div>
                        </div>
                      </button>

                      <button
                        onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                        className={`p-3.5 bg-white/10 flex items-center space-x-2.5 text-left ${
                          isSamsung ? 'rounded-2xl' : 'rounded-full'
                        }`}
                      >
                        {settings.soundEnabled ? (
                          <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <VolumeX className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <div>
                          <div className="text-xs font-bold">Sound</div>
                          <div className="text-[10px] text-white/60">{settings.soundEnabled ? 'Ring' : 'Mute'}</div>
                        </div>
                      </button>
                    </div>

                    {/* Horizontal Material/One UI Volume Slider */}
                    <div className="bg-white/10 rounded-2xl p-3 flex items-center space-x-3">
                      <Volume2 className="w-4 h-4 text-white/80 shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={volumeLevel}
                        onChange={e => setVolumeLevel(Number(e.target.value))}
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono tabular-nums w-8 text-right">{volumeLevel}%</span>
                    </div>

                    {/* Notifications */}
                    <div className="space-y-2 pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold flex items-center space-x-1.5">
                          <Bell className="w-3.5 h-3.5 text-sky-400" />
                          <span>Notifications ({notifications.length})</span>
                        </span>
                        {notifications.length > 0 && (
                          <button onClick={clearNotifications} className="text-[11px] text-sky-400">
                            Clear all
                          </button>
                        )}
                      </div>
                      {notifications.map(n => (
                        <div key={n.id} className="bg-white/10 border border-white/10 rounded-2xl p-3 text-xs space-y-0.5">
                          <div className="flex justify-between text-[10px] text-white/70">
                            <span className="font-semibold text-sky-300">{n.appName}</span>
                            <button onClick={() => dismissNotification(n.id)}>
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="font-semibold">{n.title}</div>
                          <div className="text-white/75 text-[11px]">{n.body}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-center text-[11px] text-white/50">Tap bottom to close panel</div>
                </div>
              )}

              {/* ANDROID / SAMSUNG LOCK SCREEN */}
              {deviceScreen === 'lock' && (
                <div
                  onClick={() => setDeviceScreen('home')}
                  className="relative flex-1 flex flex-col items-center justify-between py-10 px-6 text-white cursor-pointer overflow-hidden"
                >
                  <img
                    src={wallpaperSrc}
                    alt="Android Lock Screen Wallpaper"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover z-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/15 to-black/55 z-0" />

                  <div className="relative z-10 text-center space-y-1.5 pt-3">
                    {isSamsung ? (
                      <>
                        <div className="text-[64px] font-bold tracking-tight leading-none tabular-nums drop-shadow-lg">
                          {currentTime}
                        </div>
                        <div className="text-xs font-medium text-white/90">{shortDate} · Clear 22°</div>
                      </>
                    ) : (
                      <>
                        <div className="text-xs font-medium text-white/90">{shortDate} · 22°</div>
                        <div className="text-[68px] font-light tracking-tight leading-none tabular-nums drop-shadow-lg">
                          {currentTime}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="relative z-10 w-full space-y-2.5">
                    {notifications.slice(0, 2).map(n => (
                      <div
                        key={n.id}
                        className="bg-black/35 backdrop-blur-2xl border border-white/15 rounded-2xl p-3 text-xs"
                      >
                        <div className="font-semibold text-sky-300 text-[10px]">{n.appName}</div>
                        <div className="font-semibold">{n.title}</div>
                        <div className="text-white/80 text-[11px] truncate">{n.body}</div>
                      </div>
                    ))}
                  </div>

                  {/* Fingerprint + Samsung Now Bar / Corner Shortcuts */}
                  <div className="relative z-10 w-full flex items-center justify-between px-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeviceScreen('browser');
                      }}
                      className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-xl border border-white/15 flex items-center justify-center"
                      title="Open Chrome"
                    >
                      <Globe className="w-4 h-4" />
                    </button>

                    <div className="flex flex-col items-center space-y-1.5">
                      <div className="w-12 h-12 rounded-full bg-black/40 border border-white/30 backdrop-blur-xl flex items-center justify-center hover:border-sky-400 transition-colors">
                        <Fingerprint className="w-6 h-6 text-white/90" />
                      </div>
                      {isSamsung ? (
                        <div className="px-3.5 py-1 rounded-full bg-black/45 backdrop-blur-xl border border-white/15 text-[10px] font-medium text-white/90">
                          One UI 7 · Tap to unlock
                        </div>
                      ) : (
                        <span className="text-[10px] text-white/80">Tap to unlock</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeviceScreen('settings');
                      }}
                      className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-xl border border-white/15 flex items-center justify-center"
                      title="Settings"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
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
                    <span className="text-xs font-semibold">Recent Apps</span>
                    <button onClick={() => setDeviceScreen('home')} className="text-xs text-sky-400 font-semibold">
                      Close
                    </button>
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
                          className="w-44 h-64 shrink-0 bg-slate-800 border border-slate-700 rounded-3xl p-4 flex flex-col justify-between cursor-pointer hover:border-indigo-400 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold truncate">{app.name}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                closeRecentApp(app.id);
                              }}
                              className="p-1 rounded-full bg-rose-500/20 text-rose-400"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex justify-center">
                            <AndroidAppIcon app={app} isSamsung={isSamsung} isDark={isDark} />
                          </div>
                          <div className="text-[10px] text-indigo-300 font-medium text-center">Tap to open</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ANDROID / SAMSUNG HOME SCREEN */}
              {deviceScreen === 'home' && (
                <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
                  {/* Flagship Generated Wallpaper */}
                  <div
                    className={`absolute inset-0 z-0 ${
                      isDark
                        ? 'bg-gradient-to-br from-slate-950 via-indigo-950 to-black'
                        : 'bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-50'
                    }`}
                  >
                    <img
                      src={wallpaperSrc}
                      alt="Android Home Wallpaper"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="relative z-10 flex-1 px-5 pt-4 pb-3 flex flex-col justify-between overflow-y-auto">
                    {/* Top Launcher Widget: One UI Weather/Clock OR Pixel At a Glance */}
                    <div className="space-y-4">
                      {isSamsung ? (
                        <button
                          type="button"
                          onClick={() => openUrlInDevice('weather today', 'android')}
                          className={`w-full rounded-[24px] px-4 py-3.5 backdrop-blur-2xl border flex items-center justify-between text-left ${
                            isDark
                              ? 'bg-black/35 border-white/15 text-white'
                              : 'bg-white/65 border-black/10 text-slate-900'
                          }`}
                        >
                          <div>
                            <div className="text-[11px] font-medium opacity-75">{shortDate}</div>
                            <div className="text-2xl font-bold tabular-nums leading-tight mt-0.5">
                              22° <span className="text-xs font-normal opacity-80">Partly Cloudy</span>
                            </div>
                          </div>
                          <CloudSun className="w-8 h-8 text-amber-400" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openUrlInDevice('weather today', 'android')}
                          className={`w-full px-1 py-1 text-left ${
                            isDark ? 'text-white drop-shadow' : 'text-slate-900'
                          }`}
                        >
                          <div className="text-lg font-medium tracking-tight">{shortDate}</div>
                          <div className="flex items-center space-x-1.5 text-xs opacity-85 mt-0.5">
                            <CloudSun className="w-4 h-4 text-amber-400" />
                            <span>22° · Clear</span>
                          </div>
                        </button>
                      )}

                      {/* App Icon Grid (Samsung Squircles vs Pixel Circles) */}
                      <div className="grid grid-cols-4 gap-x-4 gap-y-5 pt-2">
                        {androidApps.map(app => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => launchApp(app)}
                            className="group flex flex-col items-center space-y-1.5 cursor-pointer"
                          >
                            <div className="group-hover:scale-105 group-active:scale-95 transition-transform">
                              <AndroidAppIcon app={app} isSamsung={isSamsung} isDark={isDark} />
                            </div>
                            <span
                              className={`text-[11px] font-medium text-center tracking-tight truncate max-w-[66px] ${
                                isDark
                                  ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]'
                                  : 'text-slate-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.75)]'
                              }`}
                            >
                              {app.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dock + Authentic Google Search Pill */}
                    <div className="space-y-3 pt-2">
                      {/* Authentic Google Search Bar */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!searchText.trim()) return;
                          openUrlInDevice(searchText, 'android');
                          setSearchText('');
                        }}
                        className={`backdrop-blur-2xl border rounded-full px-3.5 py-2 flex items-center space-x-2.5 shadow-lg ${
                          isDark
                            ? 'bg-zinc-900/85 border-white/15 text-white'
                            : 'bg-white/90 border-black/10 text-slate-900'
                        }`}
                      >
                        <GoogleGLogoSvg className="w-4 h-4 shrink-0" />
                        <input
                          type="text"
                          value={searchText}
                          onChange={e => setSearchText(e.target.value)}
                          placeholder="Search Google or type URL"
                          className="text-xs bg-transparent flex-1 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="p-1 rounded-full text-sky-500 hover:bg-sky-500/15 transition-colors"
                          title="Search"
                        >
                          <Globe className="w-4 h-4" />
                        </button>
                      </form>

                      {/* Translucent Dock */}
                      <div
                        className={`backdrop-blur-2xl border rounded-[26px] px-4 py-2.5 flex items-center justify-around shadow-xl ${
                          isDark
                            ? 'bg-zinc-900/70 border-white/15'
                            : 'bg-white/70 border-black/10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setDeviceScreen('browser')}
                          className="hover:scale-105 active:scale-95 transition-transform"
                          title="Chrome"
                        >
                          <AndroidAppIcon
                            app={
                              chromeApp || {
                                id: 'dock-chrome',
                                name: 'Chrome',
                                packageName: 'com.android.chrome',
                                version: '131',
                                size: 'System',
                                platform: 'android',
                                installDate: '',
                                permissions: [],
                                category: 'browser',
                              }
                            }
                            isSamsung={isSamsung}
                            isDark={isDark}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => keepApp && launchApp(keepApp)}
                          className="hover:scale-105 active:scale-95 transition-transform"
                          title="Google Keep"
                        >
                          <AndroidAppIcon
                            app={
                              keepApp || {
                                id: 'dock-keep',
                                name: 'Keep',
                                packageName: 'com.google.android.keep',
                                version: '5.24',
                                size: 'System',
                                platform: 'android',
                                installDate: '',
                                permissions: [],
                                category: 'productivity',
                              }
                            }
                            isSamsung={isSamsung}
                            isDark={isDark}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeviceScreen('settings')}
                          className="hover:scale-105 active:scale-95 transition-transform"
                          title="Settings"
                        >
                          <AndroidAppIcon
                            app={
                              settingsApp || {
                                id: 'dock-settings',
                                name: 'Settings',
                                packageName: 'com.android.settings',
                                version: '15.0',
                                size: 'System',
                                platform: 'android',
                                installDate: '',
                                permissions: [],
                                category: 'utilities',
                              }
                            }
                            isSamsung={isSamsung}
                            isDark={isDark}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('apps')}
                          className="hover:scale-105 active:scale-95 transition-transform"
                          title="APK Manager"
                        >
                          <AndroidAppIcon
                            app={{
                              id: 'dock-apk',
                              name: 'APK',
                              packageName: 'com.android.vending',
                              version: '15',
                              size: 'System',
                              platform: 'android',
                              installDate: '',
                              permissions: [],
                              category: 'utilities',
                            }}
                            isSamsung={isSamsung}
                            isDark={isDark}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Navigation Bar (Classic Samsung 3-button vs Pixel Gesture Pill) */}
              {isSamsung ? (
                <div
                  className={`h-10 backdrop-blur flex items-center justify-around z-40 select-none shrink-0 border-t ${
                    isDark ? 'bg-black/85 border-white/10 text-white/75' : 'bg-white/85 border-black/10 text-slate-700'
                  }`}
                >
                  <button
                    onClick={() => setDeviceScreen(deviceScreen === 'switcher' ? 'home' : 'switcher')}
                    className="p-2 hover:text-sky-400"
                    title="Recent Apps"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeviceScreen('home')} className="p-2 hover:text-sky-400" title="Home">
                    <Circle className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeviceScreen('home')} className="p-2 hover:text-sky-400" title="Back">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div
                  className={`h-7 flex items-center justify-center z-40 shrink-0 ${
                    deviceScreen === 'home' || deviceScreen === 'lock'
                      ? 'bg-transparent'
                      : isDark
                      ? 'bg-slate-950'
                      : 'bg-white'
                  }`}
                >
                  <button
                    onClick={() => {
                      if (deviceScreen === 'lock') setDeviceScreen('home');
                      else if (deviceScreen === 'home') setDeviceScreen('switcher');
                      else setDeviceScreen('home');
                    }}
                    title="Home / Overview"
                    className={`w-28 h-[4px] rounded-full transition-colors cursor-pointer ${
                      deviceScreen === 'home' || deviceScreen === 'lock' || isDark
                        ? 'bg-white/75 hover:bg-white'
                        : 'bg-slate-900/40 hover:bg-slate-900'
                    }`}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </EmulatorWorkspacePanels>
  );
};
