import React from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { Settings as SettingsIcon, Smartphone, Battery, Wifi, Moon, Sun, Sliders, Shield } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, devices } = useEmulator();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
          <SettingsIcon className="w-3.5 h-3.5 text-indigo-400" />
          <span>Device & Runtime Configuration</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">Emulator Settings</h1>
        <p className="text-slate-400 text-sm">
          Customize device hardware specifications, network conditions, battery levels, and display parameters.
        </p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        
        {/* Device Model Selector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center space-x-3">
            <Smartphone className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-white text-lg">Default Device Model</h2>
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
        </div>

        {/* Battery & Power */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center space-x-3">
            <Battery className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-white text-lg">Battery & Power Simulation</h2>
          </div>
          <div className="space-y-4 max-w-lg">
            <div className="flex justify-between text-sm text-slate-300">
              <span>Battery Level: <strong>{settings.batteryLevel}%</strong></span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              value={settings.batteryLevel}
              onChange={e => updateSettings({ batteryLevel: Number(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <label className="flex items-center space-x-3 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={settings.isCharging}
                onChange={e => updateSettings({ isCharging: e.target.checked })}
                className="w-4 h-4 rounded bg-slate-950 border-slate-800 accent-indigo-600"
              />
              <span className="text-sm text-slate-200 font-medium">Simulate Charger Connected</span>
            </label>
          </div>
        </div>

        {/* Network Connection */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center space-x-3">
            <Wifi className="w-5 h-5 text-sky-400" />
            <h2 className="font-bold text-white text-lg">Network Simulation</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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

        {/* Display Theme & Scaling */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center space-x-3">
            <Sliders className="w-5 h-5 text-purple-400" />
            <h2 className="font-bold text-white text-lg">Display & Theme</h2>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold text-white">System Dark Mode</div>
              <div className="text-xs text-slate-400">Toggle dark color scheme across the virtual environment</div>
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
        </div>

      </div>

    </div>
  );
};
