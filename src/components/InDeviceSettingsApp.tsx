import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import {
  Wifi,
  Battery,
  Moon,
  Sun,
  Smartphone,
  ChevronRight,
  ChevronLeft,
  Volume2,
  Cpu,
  ShieldCheck,
} from 'lucide-react';

interface InDeviceSettingsAppProps {
  platform: 'ios' | 'android';
  onClose: () => void;
}

export const InDeviceSettingsApp: React.FC<InDeviceSettingsAppProps> = ({ platform, onClose }) => {
  const {
    currentDevice,
    effectiveOsVersion,
    effectiveResolution,
    settings,
    updateSettings,
    runtimeStatus,
    installedApps,
  } = useEmulator();

  const [subPage, setSubPage] = useState<'root' | 'about' | 'network'>('root');
  const isDark = settings.darkMode;
  const isIos = platform === 'ios';
  const isSamsung = currentDevice.id === 'galaxy-s25-ultra';

  const bg = isDark
    ? isIos
      ? 'bg-black text-white'
      : 'bg-[#111318] text-white'
    : isIos
    ? 'bg-[#F2F2F7] text-slate-900'
    : 'bg-[#F5F7FA] text-slate-900';

  const card = isDark
    ? isIos
      ? 'bg-[#1C1C1E] border-white/[0.06]'
      : 'bg-[#1E2028] border-white/[0.06]'
    : 'bg-white border-black/[0.05]';

  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const accentText = isIos ? 'text-[#007AFF]' : isSamsung ? 'text-[#3E7BFF]' : 'text-[#4C8DF6]';

  return (
    <div className={`flex-1 flex flex-col h-full overflow-y-auto ${bg}`}>
      {/* Native Top Bar */}
      <div
        className={`px-4 py-3 border-b flex items-center justify-between sticky top-0 z-10 backdrop-blur-xl ${
          isDark ? 'bg-black/80 border-white/10' : 'bg-white/80 border-black/10'
        }`}
      >
        {subPage !== 'root' ? (
          <button onClick={() => setSubPage('root')} className={`flex items-center text-xs font-semibold ${accentText}`}>
            <ChevronLeft className="w-4 h-4" />
            <span>Settings</span>
          </button>
        ) : (
          <span className="font-bold text-lg tracking-tight">Settings</span>
        )}
        <button onClick={onClose} className={`text-xs font-semibold ${accentText}`}>
          Done
        </button>
      </div>

      <div className="p-4 space-y-4 text-xs">
        {subPage === 'root' && (
          <>
            {/* Apple Account / Samsung / Pixel Profile Header */}
            <div className={`p-3.5 ${isIos ? 'rounded-xl' : 'rounded-2xl'} border flex items-center space-x-3 ${card}`}>
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-white ${
                  isIos
                    ? 'bg-gradient-to-br from-[#007AFF] to-[#5856D6]'
                    : isSamsung
                    ? 'bg-gradient-to-br from-[#3E7BFF] to-[#1D4ED8]'
                    : 'bg-gradient-to-br from-[#4285F4] to-[#0F9D58]'
                }`}
              >
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-[13px] truncate">{currentDevice.name}</div>
                <div className={`text-[11px] ${muted}`}>
                  {effectiveOsVersion} · {installedApps.filter(a => a.platform === platform).length} apps
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>

            {/* Settings Rows */}
            <div
              className={`${isIos ? 'rounded-xl' : 'rounded-2xl'} border divide-y ${card} ${
                isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'
              }`}
            >
              <button
                onClick={() => setSubPage('network')}
                className="w-full p-3.5 flex items-center justify-between text-left"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-7 h-7 ${isIos ? 'rounded-lg bg-[#007AFF]' : 'rounded-full bg-sky-500'} text-white flex items-center justify-center`}
                  >
                    <Wifi className="w-4 h-4" />
                  </div>
                  <span className="font-medium">{isIos ? 'Wi-Fi & Cellular' : 'Connections'}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className={muted}>{settings.networkType}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>

              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-7 h-7 ${isIos ? 'rounded-lg bg-[#5856D6]' : 'rounded-full bg-indigo-500'} text-white flex items-center justify-center`}
                  >
                    {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  </div>
                  <span className="font-medium">{isIos ? 'Dark Appearance' : 'Dark mode'}</span>
                </div>
                <button
                  onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                    isDark ? (isIos ? 'bg-[#34C759]' : 'bg-[#3E7BFF]') : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      isDark ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-7 h-7 ${isIos ? 'rounded-lg bg-[#34C759]' : 'rounded-full bg-emerald-500'} text-white flex items-center justify-center`}
                  >
                    <Battery className="w-4 h-4" />
                  </div>
                  <span className="font-medium">Battery</span>
                </div>
                <span className={`${muted} tabular-nums`}>
                  {settings.batteryLevel}% {settings.isCharging ? '· Charging' : ''}
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-7 h-7 ${isIos ? 'rounded-lg bg-[#FF2D55]' : 'rounded-full bg-rose-500'} text-white flex items-center justify-center`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <span className="font-medium">{isIos ? 'Sounds & Haptics' : 'Sounds and vibration'}</span>
                </div>
                <button
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                    settings.soundEnabled ? (isIos ? 'bg-[#34C759]' : 'bg-[#3E7BFF]') : 'bg-slate-400'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                onClick={() => setSubPage('about')}
                className="w-full p-3.5 flex items-center justify-between text-left"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-7 h-7 ${isIos ? 'rounded-lg bg-slate-500' : 'rounded-full bg-slate-500'} text-white flex items-center justify-center`}
                  >
                    <Cpu className="w-4 h-4" />
                  </div>
                  <span className="font-medium">{isIos ? 'General → About' : 'About phone'}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </>
        )}

        {subPage === 'network' && (
          <div className={`${isIos ? 'rounded-xl' : 'rounded-2xl'} border p-3.5 space-y-2 ${card}`}>
            <div className="font-semibold pb-1">Select Active Connection</div>
            {(['5G', '4G', 'WiFi', 'Offline'] as const).map(net => (
              <button
                key={net}
                onClick={() => updateSettings({ networkType: net })}
                className={`w-full p-3 rounded-xl flex items-center justify-between ${
                  settings.networkType === net
                    ? isIos
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-[#3E7BFF] text-white'
                    : isDark
                    ? 'bg-white/5'
                    : 'bg-slate-100'
                }`}
              >
                <span className="font-medium">{net}</span>
                {settings.networkType === net && <ShieldCheck className="w-4 h-4" />}
              </button>
            ))}
          </div>
        )}

        {subPage === 'about' && (
          <div
            className={`${isIos ? 'rounded-xl' : 'rounded-2xl'} border divide-y ${card} ${
              isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'
            }`}
          >
            <div className="p-3.5 flex justify-between">
              <span className={muted}>Model Name</span>
              <span className="font-semibold">{currentDevice.name}</span>
            </div>
            <div className="p-3.5 flex justify-between">
              <span className={muted}>OS Version</span>
              <span className="font-semibold">{effectiveOsVersion}</span>
            </div>
            <div className="p-3.5 flex justify-between">
              <span className={muted}>Display Resolution</span>
              <span className="font-semibold tabular-nums">
                {effectiveResolution.width} × {effectiveResolution.height} px
              </span>
            </div>
            <div className="p-3.5 flex justify-between">
              <span className={muted}>Runtime</span>
              <span className="font-semibold">
                {runtimeStatus.connected ? 'Remote Android VM' : 'Browser Sandbox'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
