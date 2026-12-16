import React, { useState, useEffect, useRef } from 'react';
import { useEmulator, formatDisplayUrl } from '../context/EmulatorContext';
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
  MousePointer,
  X,
  Home,
  Search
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
    browserTabs,
    activeBrowserTabId,
  } = useEmulator();

  const activeTab = browserTabs.find(t => t.id === activeBrowserTabId) || browserTabs[0];
  const [quickUrl, setQuickUrl] = useState(formatDisplayUrl(activeTab.url));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bridgeInput, setBridgeInput] = useState(runtimeStatus.endpoint || '');
  const [bridgeFeedback, setBridgeFeedback] = useState<string | null>(null);
  const quickInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (document.activeElement !== quickInputRef.current) {
      setQuickUrl(formatDisplayUrl(activeTab.url));
    }
  }, [activeTab.url]);

  const platformDevices = devices.filter(d => d.platform === platform);
  const platformApps = installedApps.filter(a => a.platform === platform || a.isPwa);

  const handleConnectBridge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bridgeInput.trim()) return;
    const res = await connectRemoteRuntime(bridgeInput.trim());
    setBridgeFeedback(res.ok ? 'Connected to Android VM bridge.' : res.error || 'Connection failed.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5 animate-fadeIn">

      {/* Clean Single Top Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-lg flex flex-wrap items-center gap-3">
        {/* Device Selector */}
        <select
          value={currentDevice.id}
          onChange={e => updateSettings({ deviceModelId: e.target.value })}
          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
          title="Select Device Model"
        >
          {platformDevices.map(d => (
            <option key={d.id} value={d.id}>{d.name} ({d.osVersion})</option>
          ))}
        </select>

        {/* Unified URL / Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!quickUrl.trim()) return;
            openUrlInDevice(quickUrl, platform);
          }}
          className="flex-1 min-w-[220px] flex items-center space-x-2"
        >
          <div className="flex-1 relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              ref={quickInputRef}
              type="text"
              value={quickUrl}
              onChange={e => setQuickUrl(e.target.value)}
              onFocus={e => e.currentTarget.select()}
              placeholder="Search Google or enter website URL..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shrink-0"
          >
            Go
          </button>
        </form>

        {/* Essential Quick Actions */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setDeviceScreen('home')}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Home Screen"
          >
            <Home className="w-4 h-4 text-sky-400" />
          </button>

          <button
            onClick={() => updateSettings({ orientation: settings.orientation === 'portrait' ? 'landscape' : 'portrait' })}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            title="Rotate Orientation"
          >
            <RotateCw className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline capitalize">{settings.orientation}</span>
          </button>

          <button
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Toggle Dark / Light Mode"
          >
            {settings.darkMode ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          <button
            onClick={() => setDrawerOpen(true)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              drawerOpen
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Controls</span>
          </button>
        </div>
      </div>

      {/* Centered Device Stage */}
      <div className="flex flex-col items-center justify-start min-h-[680px]">
        {children}
      </div>

      {/* Collapsible Controls & Inspector Slide-Over Drawer */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fadeIn"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full overflow-y-auto p-6 space-y-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <h2 className="font-bold text-white text-base">Device Controls & Inspector</h2>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* OS & Dimensions */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">OS Version</label>
                <select
                  value={effectiveOsVersion}
                  onChange={e => updateSettings({ osVersionOverride: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {currentDevice.supportedOsVersions.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-400">Viewport Size (px)</label>
                  {(settings.customWidth || settings.customHeight) && (
                    <button
                      onClick={() => updateSettings({ customWidth: null, customHeight: null })}
                      className="text-[11px] text-indigo-400 hover:underline"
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
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                  <input
                    type="number"
                    min={480}
                    max={1600}
                    value={effectiveResolution.height}
                    onChange={e => updateSettings({ customHeight: Number(e.target.value) })}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Display Scale</span>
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

            {/* Lock, App Switcher, Network, Battery */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { onToggleLock(); setDrawerOpen(false); }}
                  className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                >
                  {isLocked ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                  <span>{isLocked ? 'Unlock Screen' : 'Lock Screen'}</span>
                </button>
                <button
                  onClick={() => { onOpenSwitcher(); setDrawerOpen(false); }}
                  className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                >
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  <span>App Switcher</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Network Mode</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['5G', '4G', 'WiFi', 'Offline'] as const).map(net => (
                    <button
                      key={net}
                      onClick={() => updateSettings({ networkType: net })}
                      className={`py-1.5 rounded-lg text-xs font-semibold ${
                        settings.networkType === net ? 'bg-indigo-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-400'
                      }`}
                    >
                      {net}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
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

            {/* Installed Apps */}
            <div className="space-y-2.5 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <Grid className="w-3.5 h-3.5 text-purple-400" />
                  <span>Apps ({platformApps.length})</span>
                </span>
                <button onClick={() => { setDrawerOpen(false); setActiveTab('apps'); }} className="text-xs text-indigo-400 hover:underline">
                  Upload APK
                </button>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {platformApps.map(app => (
                  <div key={app.id} className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-semibold text-white truncate">{app.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{app.packageName}</div>
                    </div>
                    <button
                      onClick={() => { launchApp(app); setDrawerOpen(false); }}
                      className="p-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white"
                    >
                      <Play className="w-3 h-3 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Remote Runtime Bridge (Android) */}
            {platform === 'android' && (
              <div className="space-y-2.5 pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Android VM Bridge</span>
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    runtimeStatus.connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                  }`}>
                    {runtimeStatus.connected ? 'Connected' : 'Sandbox'}
                  </span>
                </div>
                {runtimeStatus.connected ? (
                  <button
                    onClick={disconnectRemoteRuntime}
                    className="w-full py-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-semibold"
                  >
                    Disconnect ({runtimeStatus.endpoint})
                  </button>
                ) : (
                  <form onSubmit={handleConnectBridge} className="flex space-x-2">
                    <input
                      type="text"
                      value={bridgeInput}
                      onChange={e => setBridgeInput(e.target.value)}
                      placeholder="wss://android-vm-host:6080"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                    />
                    <button type="submit" className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center space-x-1">
                      <Plug className="w-3.5 h-3.5" />
                      <span>Connect</span>
                    </button>
                  </form>
                )}
                {bridgeFeedback && <div className="text-[11px] text-amber-300">{bridgeFeedback}</div>}
              </div>
            )}

            {/* Recent Logs */}
            <div className="space-y-2 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Recent Logs</span>
                </span>
                <button onClick={() => { setDrawerOpen(false); setActiveTab('devtools'); }} className="text-xs text-indigo-400 hover:underline">
                  Full DevTools
                </button>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 font-mono text-[10px] space-y-1 max-h-32 overflow-y-auto">
                {logs.slice(0, 6).map(log => (
                  <div key={log.id} className="truncate text-slate-300">
                    <span className="text-slate-500 mr-1.5">{log.timestamp}</span>
                    <span>{log.message}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
