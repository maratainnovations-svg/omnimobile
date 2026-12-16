import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import {
  Terminal,
  Trash2,
  Activity,
  Wifi,
  Cpu,
  AlertTriangle,
  CheckCircle,
  Info,
  Download,
  Globe
} from 'lucide-react';

export const DevToolsPanel: React.FC = () => {
  const {
    logs,
    clearLogs,
    networkLogs,
    clearNetworkLogs,
    fps,
    settings,
    runtimeStatus,
    installedApps,
    browserTabs,
  } = useEmulator();

  const [filter, setFilter] = useState<'all' | 'info' | 'warn' | 'error' | 'success'>('all');
  const [activeSubTab, setActiveSubTab] = useState<'console' | 'network'>('console');

  const filteredLogs = logs.filter(l => filter === 'all' || l.level === filter);

  // Real Chromium performance.memory telemetry if supported, otherwise live session object counts
  const perfMem = (performance as unknown as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
  const memoryLabel = perfMem
    ? `${(perfMem.usedJSHeapSize / (1024 * 1024)).toFixed(1)} MB / ${(perfMem.jsHeapSizeLimit / (1024 * 1024)).toFixed(0)} MB`
    : `${browserTabs.length} Tabs • ${installedApps.length} Apps`;

  const avgLatency = networkLogs.length > 0
    ? `${Math.round(networkLogs.reduce((sum, r) => sum + r.latencyMs, 0) / networkLogs.length)} ms`
    : 'No requests yet';

  const handleExportLogs = () => {
    const blob = new Blob([JSON.stringify({ logs, networkLogs }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnimobile-devtools-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">

      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            <span>Developer Inspector & Live Telemetry</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">DevTools Console & Network</h1>
          <p className="text-slate-400 text-sm">
            Inspect real-time emulator frame rate, memory heap, proxied mobile HTTP requests, and APK manifest events.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportLogs}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={() => { clearLogs(); clearNetworkLogs(); }}
            className="flex items-center space-x-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Live Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center space-x-4 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Render Frame Rate</div>
            <div className="text-2xl font-extrabold text-white mt-1">{fps} FPS</div>
            <div className="text-[11px] text-slate-500">{runtimeStatus.connected ? 'Remote Stream' : 'Browser Sandbox'}</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center space-x-4 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              {perfMem ? 'JS Heap Memory' : 'Active Session Objects'}
            </div>
            <div className="text-xl font-extrabold text-white mt-1">{memoryLabel}</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center space-x-4 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Wifi className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Avg Proxy Latency ({settings.networkType})</div>
            <div className="text-2xl font-extrabold text-white mt-1">{avgLatency}</div>
          </div>
        </div>
      </div>

      {/* Console / Network Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveSubTab('console')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeSubTab === 'console' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Console ({filteredLogs.length})</span>
            </button>
            <button
              onClick={() => setActiveSubTab('network')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeSubTab === 'network' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Network ({networkLogs.length})</span>
            </button>
          </div>

          {activeSubTab === 'console' && (
            <div className="flex items-center space-x-1.5 text-xs font-semibold">
              {(['all', 'info', 'success', 'warn', 'error'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                    filter === f ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

        {activeSubTab === 'console' ? (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-xs max-h-[500px] overflow-y-auto space-y-2">
            {filteredLogs.map(log => {
              let Icon = Info;
              let color = 'text-sky-400';
              if (log.level === 'success') { Icon = CheckCircle; color = 'text-emerald-400'; }
              if (log.level === 'warn') { Icon = AlertTriangle; color = 'text-amber-400'; }
              if (log.level === 'error') { Icon = AlertTriangle; color = 'text-rose-400'; }

              return (
                <div key={log.id} className="flex items-start space-x-3 py-1.5 border-b border-slate-900 last:border-0">
                  <span className="text-slate-500 shrink-0">{log.timestamp}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-slate-900 shrink-0 ${color}`}>
                    {log.source}
                  </span>
                  <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${color}`} />
                  <span className="text-slate-300 flex-1 break-all">{log.message}</span>
                </div>
              );
            })}
            {filteredLogs.length === 0 && (
              <div className="text-center py-12 text-slate-500">No console logs found for filter '{filter}'.</div>
            )}
          </div>
        ) : (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden font-mono text-xs max-h-[500px] overflow-y-auto">
            {networkLogs.length === 0 ? (
              <div className="text-center py-12 text-slate-500">Navigate to a website in Safari, Chrome, or the Browser tab to capture requests.</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                    <th className="p-3">Time</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Target URL</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">UA</th>
                    <th className="p-3 text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {networkLogs.map(req => (
                    <tr key={req.id} className="hover:bg-slate-900/40">
                      <td className="p-3 text-slate-500 whitespace-nowrap">{req.timestamp}</td>
                      <td className="p-3 text-indigo-400 font-bold">{req.method}</td>
                      <td className="p-3 text-slate-200 max-w-xs truncate">{req.url}</td>
                      <td className={`p-3 ${String(req.status).includes('ERR') ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {req.status}
                      </td>
                      <td className="p-3 text-slate-400 uppercase">{req.userAgent}</td>
                      <td className="p-3 text-right text-slate-300">{req.latencyMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
