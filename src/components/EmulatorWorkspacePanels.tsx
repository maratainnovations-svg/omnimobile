import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { OSPlatform } from '../types';
import {
  Sliders,
  RotateCw,
  Globe,
  Terminal,
  Cpu,
  Lock,
  Unlock,
  Layers,
  Grid,
  Plug,
  Play,
  Moon,
  Sun,
  MousePointer
} from 'lucide-react';

interface EmulatorWorkspacePanelsProps {
  platform: OSPlatform;
  isLocked: boolean;
  onToggleLock: () => void;
  onOpenSwitcher: () => void;
  children: React.ReactNode;
}

export const EmulatorWorkspacePanels: React.FC<EmulatorWorkspacePanelsProps> = ({
  platform,
  isLocked,
  onToggleLock,
  onOpenSwitcher,
  children,
}) => {
  const {
    devices,
    currentDevice,
    effectiveOsVersion,
    effectiveResolution,
    settings,
    updateSettings,
    logs,
    installedApps,
    launchApp,
    openUrlInDevice,
    runtimeStatus,
    connectRemoteRuntime,
    disconnectRemoteRuntime,
    setActiveTab,
    setDeviceScreen,
  } = useEmulator();

  const [quickUrl, setQuickUrl] = useState('https://en.wikipedia.org');
  const [bridgeInput, setBridgeInput] = useState(runtimeStatus.endpoint || '');
  const [bridgeFeedback, setBridgeFeedback] = useState<string | null>(null);

  const platformDevices = devices.filter(d => d.platform === platform);
  const platformApps = installedApps.filter(a => a.platform === platform || a.isPwa);

  const handleConnectBridge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bridgeInput.trim()) return;
    const res = await connectRemoteRuntime(bridgeInput.trim());
    setBridgeFeedback(res.ok ? 'Connected to Android VM bridge.' : res.error || 'Connection failed.');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-fadeIn">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

        {/* Left Docked Panel: Device Configuration */}
        <aside className="xl:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <h2 className="font-bold text-white text-sm">Device Controls</h2>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase">
              {platform}
            </span>
          </div>

          {/* Model & OS Version */}
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Device Model</label>
              <select
                value={currentDevice.id}
                onChange={e => updateSettings({ deviceModelId: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {platformDevices.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Supported OS Version</label>
              <select
                value={effectiveOsVersion}
                onChange={e => updateSettings({ osVersionOverride: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {currentDevice.supportedOsVersions.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom Resolution & Scale */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-slate-400">Viewport Dimensions (px)</label>
              {(settings.customWidth || settings.customHeight) && (
                <button
                  onClick={() => updateSettings({ customWidth: null, customHeight: null })}
                  className="text-[10px] text-indigo-400 hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={280}
                max={1280}
                value={effectiveResolution.width}
                onChange={e => updateSettings({ customWidth: Number(e.target.value) })}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                title="Width (px)"
              />
              <input
                type="number"
                min={480}
                max={1600}
                value={effectiveResolution.height}
                onChange={e => updateSettings({ customHeight: Number(e.target.value) })}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                title="Height (px)"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Display Scaling</span>
                <span className="text-white font-mono">{Math.round(settings.displayScale * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.55"
                max="1.15"
                step="0.05"
                value={settings.displayScale}
                onChange={e => updateSettings({ displayScale: Number(e.target.value) })}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Orientation, Theme, Touch, Lock */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
            <button
              onClick={() => updateSettings({ orientation: settings.orientation === 'portrait' ? 'landscape' : 'portrait' })}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              <RotateCw className="w-3.5 h-3.5 text-indigo-400" />
              <span className="capitalize">{settings.orientation}</span>
            </button>

            <button
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              {settings.darkMode ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span>{settings.darkMode ? 'Dark OS' : 'Light OS'}</span>
            </button>

            <button
              onClick={onToggleLock}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              {isLocked ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
              <span>{isLocked ? 'Unlock' : 'Lock Screen'}</span>
            </button>

            <button
              onClick={onOpenSwitcher}
              className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>App Switcher</span>
            </button>
          </div>

          {/* Network & Battery */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Network Connection</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['5G', '4G', 'WiFi', 'Offline'] as const).map(net => (
                  <button
                    key={net}
                    onClick={() => updateSettings({ networkType: net })}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                      settings.networkType === net
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {net}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Battery Level</span>
                <span className="text-white font-mono">{settings.batteryLevel}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={settings.batteryLevel}
                onChange={e => updateSettings({ batteryLevel: Number(e.target.value) })}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
              <span className="flex items-center space-x-1.5">
                <MousePointer className="w-3.5 h-3.5 text-indigo-400" />
                <span>Touch Cursor Simulation</span>
              </span>
              <input
                type="checkbox"
                checked={settings.touchSimulation}
                onChange={e => updateSettings({ touchSimulation: e.target.checked })}
                className="accent-indigo-600"
              />
            </label>
          </div>
        </aside>

        {/* Center Stage: Smartphone Emulator Frame */}
        <section className="xl:col-span-6 flex flex-col items-center justify-start min-h-[720px]">
          {children}
        </section>

        {/* Right Docked Panel: Quick URL Launcher, Apps, Runtime & Live Logs */}
        <aside className="xl:col-span-3 space-y-5">

          {/* Quick Web Test Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <h3 className="font-bold text-white text-sm">Test URL in Device</h3>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                openUrlInDevice(quickUrl, platform);
              }}
              className="flex space-x-2"
            >
              <input
                type="text"
                value={quickUrl}
                onChange={e => setQuickUrl(e.target.value)}
                placeholder="https://example.com"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Open
              </button>
            </form>
            <button
              onClick={() => setDeviceScreen('home')}
              className="w-full py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium"
            >
              Return to Home Screen
            </button>
          </div>

          {/* Runtime Architecture Status (Honest Distinction) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-white text-sm">Runtime Environment</h3>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                runtimeStatus.connected
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}>
                {runtimeStatus.connected ? 'Remote VM Active' : 'Browser Sandbox'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {platform === 'ios'
                ? 'iOS uses authorized web simulation (Safari mobile viewport, PWAs, and simulated system UI). Native IPA binaries are not executed.'
                : runtimeStatus.connected
                ? `Connected to external Android runtime at ${runtimeStatus.endpoint}.`
                : 'APK files are parsed with real binary AXML decoding on the backend. Connect an external WebSocket/ADB runtime bridge for native Dalvik/ART execution.'}
            </p>

            {platform === 'android' && (
              runtimeStatus.connected ? (
                <button
                  onClick={disconnectRemoteRuntime}
                  className="w-full py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold"
                >
                  Disconnect Remote VM
                </button>
              ) : (
                <form onSubmit={handleConnectBridge} className="space-y-2">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={bridgeInput}
                      onChange={e => setBridgeInput(e.target.value)}
                      placeholder="wss://android-vm-host:6080"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center space-x-1"
                    >
                      <Plug className="w-3.5 h-3.5" />
                      <span>Connect</span>
                    </button>
                  </div>
                  {bridgeFeedback && (
                    <div className="text-[10px] text-amber-300">{bridgeFeedback}</div>
                  )}
                </form>
              )
            )}
          </div>

          {/* Quick App Launcher */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Grid className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-white text-sm">Installed ({platformApps.length})</h3>
              </div>
              <button onClick={() => setActiveTab('apps')} className="text-[11px] text-indigo-400 hover:underline">
                Manage APKs
              </button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {platformApps.map(app => (
                <div
                  key={app.id}
                  className="flex items-center justify-between bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-semibold text-white truncate">{app.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{app.packageName}</div>
                  </div>
                  <button
                    onClick={() => launchApp(app)}
                    className="p-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-colors"
                    title="Launch"
                  >
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Live Console Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-white text-sm">Live Console</h3>
              </div>
              <button onClick={() => setActiveTab('devtools')} className="text-[11px] text-indigo-400 hover:underline">
                Full DevTools
              </button>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 font-mono text-[10px] space-y-1.5 max-h-36 overflow-y-auto">
              {logs.slice(0, 6).map(log => (
                <div key={log.id} className="truncate text-slate-300">
                  <span className="text-slate-500 mr-1.5">{log.timestamp}</span>
                  <span className={
                    log.level === 'error' ? 'text-rose-400' :
                    log.level === 'warn' ? 'text-amber-400' :
                    log.level === 'success' ? 'text-emerald-400' : 'text-sky-400'
                  }>[{log.source}]</span>{' '}
                  <span>{log.message}</span>
                </div>
              ))}
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
};
