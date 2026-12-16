import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { Terminal, Trash2, Activity, Wifi, Cpu, AlertTriangle, CheckCircle, Info } from 'lucide-react';

export const DevToolsPanel: React.FC = () => {
  const { logs, clearLogs } = useEmulator();
  const [filter, setFilter] = useState<'all' | 'info' | 'warn' | 'error' | 'success'>('all');

  const filteredLogs = logs.filter(l => filter === 'all' || l.level === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            <span>Developer Inspector & Telemetry</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">DevTools Console</h1>
          <p className="text-slate-400 text-sm">
            Inspect real-time virtual machine logs, track APK installation events, and monitor performance metrics.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={clearLogs}
            className="flex items-center space-x-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Logs</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center space-x-4 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Virtual CPU Load</div>
            <div className="text-2xl font-extrabold text-white mt-1">12.4%</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center space-x-4 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Memory Usage</div>
            <div className="text-2xl font-extrabold text-white mt-1">348 MB / 4 GB</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center space-x-4 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Wifi className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Network Latency</div>
            <div className="text-2xl font-extrabold text-white mt-1">24 ms (5G)</div>
          </div>
        </div>
      </div>

      {/* Console Logs Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-indigo-400" />
            <span className="font-bold text-white text-sm">Console Output ({filteredLogs.length})</span>
          </div>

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
        </div>

        {/* Logs list */}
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

      </div>

    </div>
  );
};
