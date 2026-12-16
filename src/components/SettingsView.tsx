import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import {
  Settings as SettingsIcon,
  Smartphone,
  Battery,
  Wifi,
  Moon,
  Sun,
  Sliders,
  Cpu,
  Plug,
  MousePointer
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    devices,
    currentDevice,
    effectiveOsVersion,
    effectiveResolution,
    runtimeStatus,
    connectRemoteRuntime,
    disconnectRemoteRuntime,
  } = useEmulator();

  const [wsEndpoint, setWsEndpoint] = useState(runtimeStatus.endpoint || '');
  const [wsStatusMsg, setWsStatusMsg] = useState<string | null>(null);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsEndpoint.trim()) return;
    const res = await connectRemoteRuntime(wsEndpoint.trim());
    setWsStatusMsg(res.ok ? 'Connected to remote Android VM.' : res.error || 'Connection failed.');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">

      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
          <SettingsIcon className="w-3.5 h-3.5 text-indigo-400" />
          <span>Device & Runtime Configuration</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">Emulator Settings</h1>
        <p className="text-slate-400 text-sm">
          Configure device profiles, supported OS versions, custom viewport dimensions, display scaling, and remote Android VM bridges.
        </p>
      </div>

      {/* Device Model & OS Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center space-x-3">
          <Smartphone className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-white text-lg">Device Model & Supported OS</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {devices.map(d => (
            <button
              key={d.id}
              onClick={() => updateSettings({ deviceModelId: d.id })}
              className={`p-4 rounded-xl border text-left transition-all ${
                settings.deviceModelId === d.id
                  ? 'bg-indigo-600/20 border-indigo-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="font-bold text-sm">{d.name}</div>
              <div className="text-xs text-slate-400 mt-1 uppercase">{d.platform} • {d.osVersion}</div>
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-white">Supported OS Version</div>
            <div className="text-xs text-slate-400">Select an officially released stable version for {currentDevice.name}</div>
          </div>
          <select
            value={effectiveOsVersion}
            onChange={e => updateSettings({ osVersionOverride: e.target.value })}
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {currentDevice.supportedOsVersions.map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Resolution, Dimensions & Scaling */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Sliders className="w-5 h-5 text-purple-400" />
            <h2 className="font-bold text-white text-lg">Resolution, Scaling & Appearance</h2>
          </div>
          {(settings.customWidth || settings.customHeight) && (
            <button
              onClick={() => updateSettings({ customWidth: null, customHeight: null })}
              className="text-xs text-indigo-400 hover:underline"
            >
              Reset to {currentDevice.screenWidth}×{currentDevice.screenHeight}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Screen Width (px)</label>
            <input
              type="number"
              min={280}
              max={1280}
              value={effectiveResolution.width}
              onChange={e => updateSettings({ customWidth: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Screen Height (px)</label>
            <input
              type="number"
              min={480}
              max={1600}
              value={effectiveResolution.height}
              onChange={e => updateSettings({ customHeight: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white font-mono"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-slate-300">
            <span>Display Scaling: <strong>{Math.round(settings.displayScale * 100)}%</strong></span>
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

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-800">
          <div>
            <div className="text-sm font-bold text-white">OS Dark / Light Mode</div>
            <div className="text-xs text-slate-400">Switches system theme across iOS, Android, and embedded browser</div>
          </div>
          <button
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-colors ${
              settings.darkMode ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {settings.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            <span>{settings.darkMode ? 'Dark Mode On' : 'Light Mode On'}</span>
          </button>
        </div>

        <label className="flex items-center justify-between pt-3 border-t border-slate-800 cursor-pointer">
          <div className="flex items-center space-x-2.5">
            <MousePointer className="w-4 h-4 text-indigo-400" />
            <div>
              <div className="text-sm font-bold text-white">Touch Cursor Simulation</div>
              <div className="text-xs text-slate-400">Show mobile touch pointer indicator inside browser viewports</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.touchSimulation}
            onChange={e => updateSettings({ touchSimulation: e.target.checked })}
            className="w-4 h-4 accent-indigo-600"
          />
        </label>
      </div>

      {/* Battery & Network */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center space-x-3">
            <Battery className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-white text-lg">Battery Simulation</h2>
          </div>
          <div className="space-y-3">
            <div className="text-sm text-slate-300">
              Level: <strong>{settings.batteryLevel}%</strong>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              value={settings.batteryLevel}
              onChange={e => updateSettings({ batteryLevel: Number(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <label className="flex items-center space-x-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={settings.isCharging}
                onChange={e => updateSettings({ isCharging: e.target.checked })}
                className="w-4 h-4 accent-indigo-600"
              />
              <span className="text-sm text-slate-200 font-medium">Charger Connected</span>
            </label>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center space-x-3">
            <Wifi className="w-5 h-5 text-sky-400" />
            <h2 className="font-bold text-white text-lg">Network Condition</h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(['5G', '4G', 'WiFi', 'Offline'] as const).map(net => (
              <button
                key={net}
                onClick={() => updateSettings({ networkType: net })}
                className={`p-3 rounded-xl border text-center font-semibold text-xs transition-all ${
                  settings.networkType === net
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {net}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Remote Android VM Bridge */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-white text-lg">Remote Android VM / ADB Bridge</h2>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
            runtimeStatus.connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
          }`}>
            {runtimeStatus.connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          To execute native Android APK binaries outside the browser sandbox, connect a WebSocket bridge (e.g., Dockerized Android Emulator / Redroid + scrcpy WebSocket gateway).
        </p>

        {runtimeStatus.connected ? (
          <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-3">
            <span className="text-xs font-mono text-emerald-300">{runtimeStatus.endpoint}</span>
            <button
              onClick={disconnectRemoteRuntime}
              className="px-4 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <form onSubmit={handleConnect} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={wsEndpoint}
              onChange={e => setWsEndpoint(e.target.value)}
              placeholder="wss://your-android-vm-bridge:6080"
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center space-x-2"
            >
              <Plug className="w-4 h-4" />
              <span>Connect Runtime</span>
            </button>
          </form>
        )}
        {wsStatusMsg && <div className="text-xs text-amber-300">{wsStatusMsg}</div>}
      </div>

    </div>
  );
};
