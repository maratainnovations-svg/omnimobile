import React from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { 
  Smartphone, 
  Apple, 
  Cpu, 
  Globe, 
  Upload, 
  Play, 
  ShieldCheck, 
  Zap, 
  Layers, 
  Terminal,
  ArrowRight
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { setActiveTab, setActiveOS, updateSettings, installedApps, devices } = useEmulator();

  const handleLaunchDevice = (deviceId: string, os: 'ios' | 'android') => {
    updateSettings({ deviceModelId: deviceId });
    setActiveOS(os);
    setActiveTab(os);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 border border-indigo-500/20 p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>Next-Gen Browser Mobile Virtualization</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
            Universal iOS & Android Web Emulator
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Test responsive web applications, launch real Android APKs, inspect touch gestures, and simulate multi-device environments directly inside your browser with zero friction.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => { setActiveOS('ios'); setActiveTab('ios'); }}
              className="flex items-center space-x-2 bg-white text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-slate-100 transition-all shadow-lg hover:scale-105"
            >
              <Apple className="w-5 h-5 text-slate-900" />
              <span>Launch iOS 18</span>
            </button>
            <button
              onClick={() => { setActiveOS('android'); setActiveTab('android'); }}
              className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/30 hover:scale-105"
            >
              <Cpu className="w-5 h-5 text-white" />
              <span>Launch Android 15</span>
            </button>
            <button
              onClick={() => setActiveTab('browser')}
              className="flex items-center space-x-2 bg-slate-800 text-slate-200 border border-slate-700 px-6 py-3 rounded-xl font-medium hover:bg-slate-700 transition-all"
            >
              <Globe className="w-5 h-5 text-indigo-400" />
              <span>Open Browser</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Launch Device Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Smartphone className="w-5 h-5 text-indigo-400" />
            <span>Select Device Preset</span>
          </h2>
          <span className="text-xs text-slate-400">{devices.length} verified configurations</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {devices.map((device) => {
            const isIOS = device.platform === 'ios';
            return (
              <div
                key={device.id}
                onClick={() => handleLaunchDevice(device.id, device.platform)}
                className="group relative bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 cursor-pointer transition-all hover:shadow-xl hover:shadow-indigo-500/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`p-2.5 rounded-xl ${isIOS ? 'bg-slate-800 text-white' : 'bg-indigo-950 text-indigo-400'}`}>
                      {isIOS ? <Apple className="w-5 h-5" /> : <Cpu className="w-5 h-5" />}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-medium">
                      {device.osVersion}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-lg group-hover:text-indigo-400 transition-colors">
                    {device.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Resolution: {device.screenWidth} × {device.screenHeight} px
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-800/80">
                  <span className="text-xs font-semibold text-slate-400 group-hover:text-white transition-colors">
                    Start Emulator
                  </span>
                  <div className="w-8 h-8 rounded-full bg-slate-800 group-hover:bg-indigo-600 flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Upload className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-white text-lg">Android APK Installer</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Upload custom APK files or drag & drop packages. Parses AndroidManifest.xml, inspects permissions, and launches apps directly inside the Android runtime.
          </p>
          <button
            onClick={() => setActiveTab('apps')}
            className="text-xs text-indigo-400 font-semibold hover:underline flex items-center space-x-1 pt-1"
          >
            <span>Manage Installed Apps ({installedApps.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Globe className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-white text-lg">Mobile Web Browser</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Full-featured mobile browser engine with multi-tab support, navigation controls, responsive viewports, and secure proxy testing for your web applications.
          </p>
          <button
            onClick={() => setActiveTab('browser')}
            className="text-xs text-indigo-400 font-semibold hover:underline flex items-center space-x-1 pt-1"
          >
            <span>Open Mobile Browser</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Terminal className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-white text-lg">Developer Tools</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Inspect live console logs, monitor simulated network requests, test touch events, and debug responsive scaling in real-time.
          </p>
          <button
            onClick={() => setActiveTab('devtools')}
            className="text-xs text-indigo-400 font-semibold hover:underline flex items-center space-x-1 pt-1"
          >
            <span>View Console Logs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
