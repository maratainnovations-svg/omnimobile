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
  ShieldCheck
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

  const bg = isDark ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-900';
  const card = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`flex-1 flex flex-col h-full overflow-y-auto ${bg}`}>
      {/* Top Navigation */}
      <div className={`px-4 py-3 border-b flex items-center justify-between sticky top-0 z-10 ${isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'} backdrop-blur`}>
        {subPage !== 'root' ? (
          <button onClick={() => setSubPage('root')} className="flex items-center text-xs font-semibold text-indigo-400">
            <ChevronLeft className="w-4 h-4" />
            <span>Settings</span>
          </button>
        ) : (
          <span className="font-bold text-base">{platform === 'ios' ? 'Settings' : 'Settings'}</span>
        )}
        <button onClick={onClose} className="text-xs font-semibold text-indigo-400">Done</button>
      </div>

      <div className="p-3.5 space-y-4 text-xs">
        {subPage === 'root' && (
          <>
            {/* Device Banner */}
            <div className={`p-3.5 rounded-2xl border flex items-center space-x-3 ${card}`}>
              <div className="w-10 h-10 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold truncate">{currentDevice.name}</div>
                <div className={`text-[11px] ${muted}`}>{effectiveOsVersion} • {installedApps.filter(a => a.platform === platform).length} apps</div>
              </div>
            </div>

            {/* Settings Rows */}
            <div className={`rounded-2xl border divide-y ${card} ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
              <button
                onClick={() => setSubPage('network')}
                className="w-full p-3 flex items-center justify-between text-left"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <span className="font-medium">{platform === 'ios' ? 'Wi-Fi & Cellular' : 'Network & Internet'}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className={muted}>{settings.networkType}</span>
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                </div>
              </button>

              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
                    {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  </div>
                  <span className="font-medium">Dark Appearance</span>
                </div>
                <button
                  onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                  className={`w-10 h-5 rounded-full transition-colors p-0.5 ${isDark ? 'bg-indigo-600' : 'bg-slate-300'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isDark ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                    <Battery className="w-4 h-4" />
                  </div>
                  <span className="font-medium">Battery</span>
                </div>
                <span className={muted}>{settings.batteryLevel}% {settings.isCharging ? '(Charging)' : ''}</span>
              </div>

              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <span className="font-medium">Sound & Haptics</span>
                </div>
                <button
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`w-10 h-5 rounded-full transition-colors p-0.5 ${settings.soundEnabled ? 'bg-emerald-600' : 'bg-slate-400'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <button
                onClick={() => setSubPage('about')}
                className="w-full p-3 flex items-center justify-between text-left"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-500/15 text-slate-400 flex items-center justify-center">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <span className="font-medium">{platform === 'ios' ? 'General → About' : 'About emulated device'}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            </div>
          </>
        )}

        {subPage === 'network' && (
          <div className={`rounded-2xl border p-3 space-y-2 ${card}`}>
            <div className="font-bold pb-1">Select Active Connection</div>
            {(['5G', '4G', 'WiFi', 'Offline'] as const).map(net => (
              <button
                key={net}
                onClick={() => updateSettings({ networkType: net })}
                className={`w-full p-2.5 rounded-xl flex items-center justify-between ${
                  settings.networkType === net ? 'bg-indigo-600 text-white' : isDark ? 'bg-slate-800' : 'bg-slate-100'
                }`}
              >
                <span className="font-medium">{net}</span>
                {settings.networkType === net && <ShieldCheck className="w-4 h-4" />}
              </button>
            ))}
          </div>
        )}

        {subPage === 'about' && (
          <div className={`rounded-2xl border divide-y ${card} ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
            <div className="p-3 flex justify-between">
              <span className={muted}>Model Name</span>
              <span className="font-semibold">{currentDevice.name}</span>
            </div>
            <div className="p-3 flex justify-between">
              <span className={muted}>OS Version</span>
              <span className="font-semibold">{effectiveOsVersion}</span>
            </div>
            <div className="p-3 flex justify-between">
              <span className={muted}>Viewport</span>
              <span className="font-semibold">{effectiveResolution.width} × {effectiveResolution.height} px</span>
            </div>
            <div className="p-3 flex justify-between">
              <span className={muted}>Execution Mode</span>
              <span className="font-semibold capitalize">{runtimeStatus.connected ? 'Remote VM' : 'Browser Sandbox'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
