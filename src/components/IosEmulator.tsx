import React, { useState, useEffect } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { AppRunnerModal } from './AppRunnerModal';
import { EmbeddedMobileBrowser } from './EmbeddedMobileBrowser';
import { InDeviceSettingsApp } from './InDeviceSettingsApp';
import { EmulatorWorkspacePanels } from './EmulatorWorkspacePanels';
import {
  IosAppIcon,
  IosBatteryPillSvg,
  IosSignalBarsSvg,
} from './MobileOsIcons';
import {
  Wifi,
  WifiOff,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  RotateCw,
  Lock,
  X,
  Bell,
  Flashlight,
  Camera,
  Search,
  Layers,
  CloudSun,
} from 'lucide-react';

const IOS_WALLPAPER_DARK = '/src/assets/images/ios_dark_wallpaper_1797448117580.jpg';
const IOS_WALLPAPER_LIGHT = '/src/assets/images/ios_light_wallpaper_1797448118061.jpg';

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
    openUrlInDevice,
  } = useEmulator();

  const [now, setNow] = useState(() => new Date());
  const [showControlCenter, setShowControlCenter] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [dynamicIslandExpanded, setDynamicIslandExpanded] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(75);
  const [showVolumeHud, setShowVolumeHud] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const shortDay = now.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase();
  const dayNum = now.getDate();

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

  const isSe = currentDevice.id === 'iphone-se';
  const isIpad = currentDevice.category === 'tablet';
  const isPro = currentDevice.id === 'iphone-16-pro';

  const outerChassisRadius = isSe ? 'rounded-[38px]' : isIpad ? 'rounded-[28px]' : 'rounded-[56px]';
  const innerScreenRadius = isSe ? 'rounded-[4px]' : isIpad ? 'rounded-[18px]' : 'rounded-[46px]';
  const chassisPadding = isSe ? 'px-3.5 py-16' : isIpad ? 'p-3.5' : 'p-[10px]';

  const chassisBackground = isPro
    ? 'linear-gradient(145deg, #52525b 0%, #27272a 42%, #18181b 72%, #3f3f46 100%)'
    : isSe
    ? 'linear-gradient(145deg, #27272a 0%, #111113 55%, #27272a 100%)'
    : 'linear-gradient(145deg, #3b465c 0%, #1c2230 50%, #2d3748 100%)';

  const wallpaperSrc = isDark ? IOS_WALLPAPER_DARK : IOS_WALLPAPER_LIGHT;
  const wallpaperOverlayTextClass = isDark || deviceScreen === 'lock' ? 'text-white' : 'text-slate-900';

  const safariApp = iosApps.find(a => a.packageName.includes('safari'));
  const messagesApp = iosApps.find(a => a.packageName.includes('MobileSMS'));
  const settingsApp = iosApps.find(a => a.packageName.includes('Preferences'));
  const notesApp = iosApps.find(a => a.packageName.includes('notes'));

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
      {/* Clean unboxed device metadata */}
      <div className="mb-3 flex items-center gap-2 text-xs text-slate-400 tabular-nums">
        <span className="font-semibold text-slate-100">{currentDevice.name}</span>
        <span aria-hidden="true">·</span>
        <span className="text-sky-300 font-medium">{effectiveOsVersion}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono">{frameWidth}×{frameHeight}</span>
      </div>

      {/* Scaled Outer Apple Hardware Chassis */}
      <div
        className="origin-top transition-transform duration-300"
        style={{
          transform: `scale(${settings.displayScale})`,
          marginBottom: `${(settings.displayScale - 1) * frameHeight}px`,
        }}
      >
        <div
          className={`relative ${chassisPadding} ${outerChassisRadius} flex items-center justify-center shadow-[0_30px_80px_rgba(0,0,0,0.72),inset_0_1px_1px_rgba(255,255,255,0.28)] border border-white/15`}
          style={{ background: chassisBackground }}
        >
          {/* Classic iPhone SE Top Earpiece & Camera */}
          {isSe && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center space-x-3 z-20">
              <div className="w-2.5 h-2.5 rounded-full bg-[#0b152a] border border-white/15" />
              <div className="w-14 h-1.5 rounded-full bg-zinc-800 border border-white/10" />
            </div>
          )}

          {/* Hardware Side Buttons */}
          {!isSe && !isIpad && (
            <button
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              title="Action Button (Toggle Silent)"
              className="absolute -left-[4px] top-24 w-[4px] h-7 bg-zinc-500 hover:bg-sky-400 rounded-l-sm cursor-pointer transition-colors"
            />
          )}
          <button
            onClick={() => triggerVolumeHud(10)}
            title="Volume Up"
            className="absolute -left-[4px] top-36 w-[4px] h-12 bg-zinc-500 hover:bg-sky-400 rounded-l-sm cursor-pointer transition-colors"
          />
          <button
            onClick={() => triggerVolumeHud(-10)}
            title="Volume Down"
            className="absolute -left-[4px] top-52 w-[4px] h-12 bg-zinc-500 hover:bg-sky-400 rounded-l-sm cursor-pointer transition-colors"
          />
          <button
            onClick={() => setDeviceScreen(deviceScreen === 'lock' ? 'home' : 'lock')}
            title="Side Power Button"
            className="absolute -right-[4px] top-40 w-[4px] h-16 bg-zinc-500 hover:bg-sky-400 rounded-r-sm cursor-pointer transition-colors"
          />
          {isPro && (
            <button
              onClick={() => setDeviceScreen('browser')}
              title="Camera Control"
              className="absolute -right-[2px] bottom-36 w-[3px] h-14 bg-zinc-900 border border-white/25 hover:border-sky-400 rounded-r-sm cursor-pointer transition-colors"
            />
          )}

          {/* Inner OLED / Liquid Retina Bezel Rim */}
          <div className={`bg-black ${isSe ? 'p-[1px]' : 'p-[2px]'} ${isSe ? 'rounded-[6px]' : isIpad ? 'rounded-[20px]' : 'rounded-[48px]'}`}>
            {/* Screen Display Container */}
            <div
              className={`relative overflow-hidden ${innerScreenRadius} flex flex-col transition-colors ${
                isDark ? 'bg-black text-white' : 'bg-white text-slate-900'
              }`}
              style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
            >
              {/* Authentic iOS Status Bar */}
              <div
                className={`h-12 px-6 pt-1 flex items-center justify-between text-[13px] font-semibold z-40 select-none shrink-0 ${
                  deviceScreen === 'browser' || deviceScreen === 'settings' || deviceScreen === 'app'
                    ? isDark
                      ? 'bg-slate-950 text-white'
                      : 'bg-white text-slate-900'
                    : deviceScreen === 'lock'
                    ? 'text-white'
                    : wallpaperOverlayTextClass
                }`}
              >
                <button
                  onClick={() => {
                    setShowControlCenter(false);
                    setShowNotificationCenter(!showNotificationCenter);
                  }}
                  className="font-semibold tabular-nums tracking-tight hover:opacity-75 min-w-[44px] text-left"
                  title="Open Notification Center"
                >
                  {currentTime}
                </button>

                {/* Dynamic Island with TrueDepth Optic Lens */}
                {currentDevice.hasDynamicIsland && (
                  <button
                    type="button"
                    onClick={() => setDynamicIslandExpanded(!dynamicIslandExpanded)}
                    className={`absolute left-1/2 -translate-x-1/2 top-[10px] bg-black rounded-full transition-all duration-300 cursor-pointer flex items-center justify-between text-white z-50 shadow-[0_2px_10px_rgba(0,0,0,0.45)] border border-white/[0.06] ${
                      dynamicIslandExpanded ? 'w-56 h-9 px-4' : 'w-[114px] h-[31px] px-3'
                    }`}
                  >
                    {dynamicIslandExpanded ? (
                      <>
                        <span className="text-[11px] font-semibold text-sky-400">{effectiveOsVersion}</span>
                        <span className="text-[11px] font-medium text-emerald-400 tabular-nums">
                          {isOffline ? 'Offline' : settings.networkType}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="w-2.5 h-2.5 rounded-full bg-zinc-950 border border-white/[0.06]" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#070f24] border border-sky-400/20 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-400/40" />
                        </span>
                      </>
                    )}
                  </button>
                )}

                <button
                  onClick={() => {
                    setShowNotificationCenter(false);
                    setShowControlCenter(!showControlCenter);
                  }}
                  className="flex items-center space-x-1.5 hover:opacity-75"
                  title="Open Control Center"
                >
                  <IosSignalBarsSvg offline={isOffline} />
                  {isOffline ? (
                    <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                  ) : settings.networkType === 'WiFi' ? (
                    <Wifi className="w-3.5 h-3.5" />
                  ) : (
                    <span className="text-[11px] font-bold tracking-tight">{settings.networkType}</span>
                  )}
                  <IosBatteryPillSvg level={settings.batteryLevel} charging={settings.isCharging} />
                </button>
              </div>

              {/* Volume HUD (Left iOS Pill) */}
              {showVolumeHud && (
                <div className="absolute left-3.5 top-28 z-50 w-2.5 h-32 bg-black/45 rounded-full overflow-hidden flex flex-col justify-end border border-white/20 backdrop-blur-xl">
                  <div className="bg-white w-full transition-all rounded-full" style={{ height: `${volumeLevel}%` }} />
                </div>
              )}

              {/* iOS 18 Control Center Overlay */}
              {showControlCenter && (
                <div
                  onClick={() => setShowControlCenter(false)}
                  className="absolute inset-0 z-50 bg-black/55 backdrop-blur-2xl p-5 pt-14 flex flex-col justify-between text-white animate-fadeIn"
                >
                  <div onClick={e => e.stopPropagation()} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white/75">Control Center</span>
                      <button
                        onClick={() => setShowControlCenter(false)}
                        className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Top Modules: Connectivity 2x2 + Sliders */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/12 border border-white/15 rounded-[24px] p-3 grid grid-cols-2 gap-2.5">
                        <button
                          onClick={() => updateSettings({ networkType: isOffline ? '5G' : 'Offline' })}
                          className={`aspect-square rounded-full flex items-center justify-center transition-colors ${
                            isOffline ? 'bg-white/15 text-white/50' : 'bg-[#007AFF] text-white'
                          }`}
                          title={isOffline ? 'Airplane Mode On' : 'Cellular Active'}
                        >
                          {isOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => updateSettings({ darkMode: !isDark })}
                          className={`aspect-square rounded-full flex items-center justify-center transition-colors ${
                            isDark ? 'bg-[#5E5CE6] text-white' : 'bg-[#FF9F0A] text-white'
                          }`}
                          title="Appearance"
                        >
                          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                          className={`aspect-square rounded-full flex items-center justify-center transition-colors ${
                            settings.soundEnabled ? 'bg-[#34C759] text-white' : 'bg-rose-500 text-white'
                          }`}
                          title="Silent Mode"
                        >
                          {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() =>
                            updateSettings({
                              orientation: settings.orientation === 'portrait' ? 'landscape' : 'portrait',
                            })
                          }
                          className="aspect-square rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
                          title="Rotate Orientation"
                        >
                          <RotateCw className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Vertical Volume & Display Brightness Capsule */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="bg-white/12 border border-white/15 rounded-[24px] p-2 flex flex-col justify-end items-center relative overflow-hidden">
                          <div
                            className="absolute bottom-0 left-0 right-0 bg-white/85 transition-all"
                            style={{ height: `${volumeLevel}%` }}
                          />
                          <Volume2 className="w-4 h-4 relative z-10 text-slate-900 mb-1.5 mix-blend-difference" />
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={volumeLevel}
                            onChange={e => setVolumeLevel(Number(e.target.value))}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            title={`Volume: ${volumeLevel}%`}
                          />
                        </div>
                        <div className="bg-white/12 border border-white/15 rounded-[24px] p-2 flex flex-col justify-end items-center relative overflow-hidden">
                          <div
                            className="absolute bottom-0 left-0 right-0 bg-white/85 transition-all"
                            style={{ height: `${settings.batteryLevel}%` }}
                          />
                          <Sun className="w-4 h-4 relative z-10 text-slate-900 mb-1.5 mix-blend-difference" />
                        </div>
                      </div>
                    </div>

                    {/* Quick Circle Tiles */}
                    <div className="grid grid-cols-4 gap-3 pt-1">
                      <button
                        onClick={() => {
                          setShowControlCenter(false);
                          setDeviceScreen('lock');
                        }}
                        className="h-14 rounded-2xl bg-white/12 border border-white/15 flex flex-col items-center justify-center space-y-1 hover:bg-white/20"
                      >
                        <Lock className="w-4 h-4" />
                        <span className="text-[10px]">Lock</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowControlCenter(false);
                          setDeviceScreen('switcher');
                        }}
                        className="h-14 rounded-2xl bg-white/12 border border-white/15 flex flex-col items-center justify-center space-y-1 hover:bg-white/20"
                      >
                        <Layers className="w-4 h-4" />
                        <span className="text-[10px]">Apps</span>
                      </button>
                      <button
                        onClick={() => setFlashlightOn(!flashlightOn)}
                        className={`h-14 rounded-2xl border flex flex-col items-center justify-center space-y-1 ${
                          flashlightOn ? 'bg-white text-slate-900 border-white' : 'bg-white/12 border-white/15'
                        }`}
                      >
                        <Flashlight className="w-4 h-4" />
                        <span className="text-[10px]">Torch</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowControlCenter(false);
                          setDeviceScreen('browser');
                        }}
                        className="h-14 rounded-2xl bg-white/12 border border-white/15 flex flex-col items-center justify-center space-y-1 hover:bg-white/20"
                      >
                        <Camera className="w-4 h-4" />
                        <span className="text-[10px]">Safari</span>
                      </button>
                    </div>
                  </div>
                  <div className="text-center text-[11px] text-white/60">Tap outside to close Control Center</div>
                </div>
              )}

              {/* Notification Center Overlay */}
              {showNotificationCenter && (
                <div
                  onClick={() => setShowNotificationCenter(false)}
                  className="absolute inset-0 z-50 bg-black/65 backdrop-blur-2xl p-5 pt-14 flex flex-col justify-between text-white animate-fadeIn"
                >
                  <div onClick={e => e.stopPropagation()} className="space-y-3 overflow-y-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold flex items-center space-x-1.5">
                        <Bell className="w-4 h-4 text-sky-400" />
                        <span>Notification Center</span>
                      </span>
                      <div className="flex items-center space-x-2">
                        {notifications.length > 0 && (
                          <button onClick={clearNotifications} className="text-[11px] text-white/70 hover:text-white">
                            Clear All
                          </button>
                        )}
                        <button onClick={() => setShowNotificationCenter(false)} className="p-1 rounded-full bg-white/15">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="text-center py-12 text-xs text-white/50">No Older Notifications</div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className="bg-white/12 border border-white/15 rounded-[20px] p-3.5 space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-white/70">
                            <span className="font-semibold">{n.appName}</span>
                            <div className="flex items-center space-x-2 tabular-nums">
                              <span>{n.time}</span>
                              <button onClick={() => dismissNotification(n.id)}>
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <div className="text-xs font-semibold">{n.title}</div>
                          <div className="text-[11px] text-white/80">{n.body}</div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="text-center text-[11px] text-white/60">Tap anywhere to close</div>
                </div>
              )}

              {/* iOS 18 LOCK SCREEN */}
              {deviceScreen === 'lock' && (
                <div
                  onClick={() => setDeviceScreen('home')}
                  className="relative flex-1 flex flex-col items-center justify-between py-8 px-5 text-white cursor-pointer overflow-hidden"
                >
                  <img
                    src={wallpaperSrc}
                    alt="iOS 18 Lock Screen Wallpaper"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover z-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/50 z-0" />

                  <div className="relative z-10 text-center pt-3 space-y-1">
                    <Lock className="w-4 h-4 mx-auto text-white/80 mb-1" />
                    <div className="text-sm font-medium text-white/90 tracking-tight">{dateLabel}</div>
                    <div className="text-[72px] font-bold tracking-tight leading-none tabular-nums drop-shadow-lg">
                      {currentTime}
                    </div>
                  </div>

                  <div className="relative z-10 w-full space-y-2.5">
                    {notifications.slice(0, 2).map(n => (
                      <div
                        key={n.id}
                        className="bg-black/35 backdrop-blur-2xl border border-white/15 rounded-[20px] p-3.5 text-xs shadow-lg"
                      >
                        <div className="flex justify-between text-[10px] text-white/75">
                          <span className="font-semibold">{n.appName}</span>
                          <span className="tabular-nums">{n.time}</span>
                        </div>
                        <div className="font-semibold mt-0.5">{n.title}</div>
                        <div className="text-white/80 text-[11px] truncate">{n.body}</div>
                      </div>
                    ))}
                  </div>

                  <div className="relative z-10 w-full flex items-center justify-between px-3 pb-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFlashlightOn(!flashlightOn);
                      }}
                      className={`w-11 h-11 rounded-full backdrop-blur-xl flex items-center justify-center border transition-colors ${
                        flashlightOn
                          ? 'bg-white text-slate-900 border-white'
                          : 'bg-black/40 border-white/20 text-white'
                      }`}
                      title="Flashlight"
                    >
                      <Flashlight className="w-5 h-5" />
                    </button>
                    <span className="text-[11px] font-medium text-white/80">Tap to unlock</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeviceScreen('browser');
                      }}
                      className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-xl border border-white/20 text-white flex items-center justify-center"
                      title="Open Safari"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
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
                    <span className="text-xs font-semibold">App Switcher</span>
                    <button onClick={() => setDeviceScreen('home')} className="text-xs text-sky-400 font-semibold">
                      Done
                    </button>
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
                          className="w-44 h-64 shrink-0 bg-slate-800 border border-slate-700 rounded-3xl p-4 flex flex-col justify-between cursor-pointer hover:border-sky-400 transition-colors"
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
                            <IosAppIcon app={app} />
                          </div>
                          <div className="text-[10px] text-sky-400 font-medium text-center">Tap to resume</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* iOS 18 HOME SCREEN */}
              {deviceScreen === 'home' && (
                <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
                  {/* Flagship Generated Wallpaper */}
                  <div
                    className={`absolute inset-0 z-0 ${
                      isDark
                        ? 'bg-gradient-to-b from-slate-950 via-indigo-950 to-black'
                        : 'bg-gradient-to-b from-sky-200 via-indigo-100 to-rose-100'
                    }`}
                  >
                    <img
                      src={wallpaperSrc}
                      alt="iOS 18 Home Wallpaper"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Top Widgets + App Icons Grid */}
                  <div className="relative z-10 flex-1 px-5 pt-4 pb-2 overflow-y-auto space-y-5">
                    {/* Native iOS 2-Column Widget Row (Weather + Calendar) */}
                    <div className="grid grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        onClick={() => openUrlInDevice('weather today', 'ios')}
                        className="h-[118px] rounded-[22px] p-3.5 text-left text-white bg-gradient-to-br from-[#2B6CB0]/85 via-[#1E3A8A]/85 to-[#0F172A]/85 backdrop-blur-2xl border border-white/20 shadow-lg flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-[11px] font-semibold opacity-90">Cupertino</span>
                          <CloudSun className="w-4 h-4 text-amber-300" />
                        </div>
                        <div>
                          <div className="text-3xl font-light tabular-nums leading-none">22°</div>
                          <div className="text-[10px] text-white/80 mt-1">Mostly Sunny</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => notesApp && launchApp(notesApp)}
                        className={`h-[118px] rounded-[22px] p-3.5 text-left backdrop-blur-2xl border shadow-lg flex flex-col justify-between ${
                          isDark
                            ? 'bg-zinc-900/75 border-white/15 text-white'
                            : 'bg-white/80 border-black/5 text-slate-900'
                        }`}
                      >
                        <div>
                          <div className="text-[11px] font-bold text-rose-500 tracking-wide">{shortDay}</div>
                          <div className="text-3xl font-light tabular-nums leading-tight">{dayNum}</div>
                        </div>
                        <div className="text-[10px] opacity-70 truncate">
                          {notifications[0]?.title || 'No upcoming events'}
                        </div>
                      </button>
                    </div>

                    {/* 4-Column Authentic iOS Squircle App Grid */}
                    <div className="grid grid-cols-4 gap-x-4 gap-y-5">
                      {iosApps.map(app => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => launchApp(app)}
                          className="group flex flex-col items-center space-y-1.5 cursor-pointer"
                        >
                          <div className="group-hover:scale-105 group-active:scale-95 transition-transform">
                            <IosAppIcon app={app} />
                          </div>
                          <span
                            className={`text-[11px] font-medium text-center tracking-tight truncate max-w-[66px] ${
                              isDark ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]' : 'text-slate-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.75)]'
                            }`}
                          >
                            {app.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* iOS Spotlight Pill + Frosted Glass Dock */}
                  <div className="relative z-10 px-4 pb-6 space-y-3">
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setDeviceScreen('browser')}
                        className="px-3.5 py-1 rounded-full bg-black/25 backdrop-blur-xl border border-white/15 text-white text-[11px] font-medium flex items-center space-x-1.5 hover:bg-black/35 transition-colors"
                      >
                        <Search className="w-3 h-3" />
                        <span>Search</span>
                      </button>
                    </div>

                    <div className="bg-white/20 backdrop-blur-2xl border border-white/25 rounded-[28px] px-4 py-3 flex items-center justify-between shadow-[0_12px_32px_rgba(0,0,0,0.28)]">
                      <button
                        type="button"
                        onClick={() => setDeviceScreen('browser')}
                        className="hover:scale-105 active:scale-95 transition-transform"
                        title="Safari"
                      >
                        <IosAppIcon
                          app={
                            safariApp || {
                              id: 'dock-safari',
                              name: 'Safari',
                              packageName: 'com.apple.mobilesafari',
                              version: '18.2',
                              size: 'System',
                              platform: 'ios',
                              installDate: '',
                              permissions: [],
                              category: 'browser',
                            }
                          }
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => messagesApp && launchApp(messagesApp)}
                        className="hover:scale-105 active:scale-95 transition-transform"
                        title="Messages"
                      >
                        <IosAppIcon
                          app={
                            messagesApp || {
                              id: 'dock-msg',
                              name: 'Messages',
                              packageName: 'com.apple.MobileSMS',
                              version: '18.2',
                              size: 'System',
                              platform: 'ios',
                              installDate: '',
                              permissions: [],
                              category: 'social',
                            }
                          }
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeviceScreen('settings')}
                        className="hover:scale-105 active:scale-95 transition-transform"
                        title="Settings"
                      >
                        <IosAppIcon
                          app={
                            settingsApp || {
                              id: 'dock-settings',
                              name: 'Settings',
                              packageName: 'com.apple.Preferences',
                              version: '18.2',
                              size: 'System',
                              platform: 'ios',
                              installDate: '',
                              permissions: [],
                              category: 'utilities',
                            }
                          }
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('apps')}
                        className="hover:scale-105 active:scale-95 transition-transform"
                        title="App Manager"
                      >
                        <IosAppIcon
                          app={{
                            id: 'dock-store',
                            name: 'App Store',
                            packageName: 'com.apple.store',
                            version: '18.2',
                            size: 'System',
                            platform: 'ios',
                            installDate: '',
                            permissions: [],
                            category: 'utilities',
                          }}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Modern iOS Home Indicator */}
              {!isSe && (
                <button
                  onClick={() => {
                    if (deviceScreen === 'lock') setDeviceScreen('home');
                    else if (deviceScreen === 'home') setDeviceScreen('switcher');
                    else setDeviceScreen('home');
                  }}
                  title="Home / App Switcher"
                  className={`absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-[4.5px] rounded-full z-40 transition-colors cursor-pointer ${
                    deviceScreen === 'home' || deviceScreen === 'lock'
                      ? 'bg-white/75 hover:bg-white'
                      : isDark
                      ? 'bg-white/60 hover:bg-white'
                      : 'bg-slate-900/40 hover:bg-slate-900'
                  }`}
                />
              )}
            </div>
          </div>

          {/* Classic iPhone SE Touch ID Home Button */}
          {isSe && (
            <button
              onClick={() => {
                if (deviceScreen === 'lock') setDeviceScreen('home');
                else if (deviceScreen === 'home') setDeviceScreen('switcher');
                else setDeviceScreen('home');
              }}
              title="Touch ID Home Button"
              className="absolute bottom-3.5 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-zinc-950 border-2 border-zinc-600 hover:border-sky-400 shadow-inner cursor-pointer transition-colors"
            />
          )}
        </div>
      </div>
    </EmulatorWorkspacePanels>
  );
};
