import React, { useState, useEffect } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { AppRunnerModal } from './AppRunnerModal';
import { 
  Wifi, 
  Battery, 
  Signal, 
  Globe, 
  Calculator, 
  FileText, 
  PlaySquare, 
  Grid, 
  RotateCw,
  Volume2,
  VolumeX,
  ChevronLeft,
  Circle,
  Square
} from 'lucide-react';

export const AndroidEmulator: React.FC = () => {
  const { currentDevice, settings, updateSettings, installedApps, setRunningApp, setActiveTab } = useEmulator();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const androidApps = installedApps.filter(app => app.platform === 'android' || !app.isSystem);

  const handleAppClick = (app: any) => {
    if (app.packageName.includes('chrome') || app.category === 'browser') {
      setActiveTab('browser');
    } else {
      setRunningApp(app);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col items-center animate-fadeIn">
      
      {/* Emulator Toolbar Controls */}
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center space-x-3">
          <span className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse"></span>
          <div>
            <h2 className="font-bold text-white text-sm">{currentDevice.name}</h2>
            <p className="text-xs text-slate-400">{currentDevice.osVersion} • {currentDevice.screenWidth}×{currentDevice.screenHeight}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => updateSettings({ orientation: settings.orientation === 'portrait' ? 'landscape' : 'portrait' })}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            title="Toggle Orientation"
          >
            <RotateCw className="w-3.5 h-3.5 text-indigo-400" />
            <span className="capitalize">{settings.orientation}</span>
          </button>

          <button
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Toggle Sound"
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
          </button>
        </div>
      </div>

      {/* Device Outer Frame */}
      <div className="relative p-3 bg-slate-900 rounded-[54px] shadow-2xl border-4 border-slate-800 flex items-center justify-center transition-all duration-300">
        
        {/* Hardware Buttons */}
        <div className="absolute -right-[18px] top-32 w-1.5 h-12 bg-slate-800 rounded-r-md"></div>
        <div className="absolute -right-[18px] top-48 w-1.5 h-16 bg-slate-800 rounded-r-md"></div>

        {/* Screen Container */}
        <div 
          className={`relative overflow-hidden bg-slate-950 rounded-[42px] border border-slate-800 shadow-inner flex flex-col transition-all ${
            settings.orientation === 'landscape' ? 'flex-row' : ''
          }`}
          style={{
            width: settings.orientation === 'portrait' ? `${currentDevice.screenWidth}px` : `${currentDevice.screenHeight}px`,
            height: settings.orientation === 'portrait' ? `${currentDevice.screenHeight}px` : `${currentDevice.screenWidth}px`,
          }}
        >
          
          {/* Android Status Bar */}
          <div className="absolute top-0 left-0 right-0 h-10 px-6 flex items-center justify-between text-white text-xs font-semibold z-40 select-none">
            <span>{currentTime}</span>

            {/* Punch hole camera cutout */}
            {currentDevice.hasPunchHole && (
              <div className="absolute left-1/2 -translate-x-1/2 top-2.5 w-3.5 h-3.5 bg-black rounded-full border border-slate-800"></div>
            )}

            <div className="flex items-center space-x-2">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <span className="text-[10px]">{settings.batteryLevel}%</span>
              <Battery className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          {/* Material You Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-900 z-0"></div>

          {/* App Runner Modal overlay */}
          <AppRunnerModal />

          {/* Home Screen Content */}
          <div className="relative z-10 flex-1 px-6 pt-14 pb-12 flex flex-col justify-between overflow-y-auto">
            
            {/* Google Search Widget Simulation */}
            <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-full px-5 py-3 flex items-center space-x-3 shadow-lg my-2">
              <span className="text-indigo-400 font-bold">G</span>
              <span className="text-xs text-slate-400 flex-1">Search or type web address</span>
              <Globe className="w-4 h-4 text-slate-400" />
            </div>

            {/* App Grid */}
            <div className="grid grid-cols-4 gap-6 py-4">
              {androidApps.map((app) => (
                <div 
                  key={app.id} 
                  onClick={() => handleAppClick(app)}
                  className="group flex flex-col items-center space-y-1.5 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-3xl bg-indigo-950 border border-indigo-500/30 shadow-lg flex items-center justify-center text-white text-xl font-bold group-hover:scale-105 transition-transform">
                    {app.icon ? (
                      <img src={app.icon} alt={app.name} className="w-full h-full object-cover rounded-3xl" />
                    ) : app.packageName.includes('chrome') ? (
                      <Globe className="w-7 h-7 text-sky-400" />
                    ) : app.packageName.includes('calculator') ? (
                      <Calculator className="w-7 h-7 text-indigo-400" />
                    ) : app.packageName.includes('keep') ? (
                      <FileText className="w-7 h-7 text-amber-400" />
                    ) : app.packageName.includes('youtube') ? (
                      <PlaySquare className="w-7 h-7 text-rose-500" />
                    ) : (
                      <span className="text-indigo-300">{app.name.charAt(0)}</span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-200 text-center tracking-tight truncate max-w-[64px]">
                    {app.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Android Dock */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-3 flex items-center justify-around shadow-2xl">
              <div onClick={() => setActiveTab('browser')} className="w-12 h-12 rounded-2xl bg-sky-600/20 text-sky-400 flex items-center justify-center shadow cursor-pointer hover:scale-105 transition-transform">
                <Globe className="w-6 h-6" />
              </div>
              <div onClick={() => setActiveTab('apps')} className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center shadow cursor-pointer hover:scale-105 transition-transform">
                <Grid className="w-6 h-6" />
              </div>
              <div onClick={() => setActiveTab('settings')} className="w-12 h-12 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center shadow cursor-pointer hover:scale-105 transition-transform">
                <Calculator className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* Android Navigation Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-10 bg-slate-950/80 backdrop-blur flex items-center justify-around text-slate-400 z-40 select-none">
            <ChevronLeft className="w-5 h-5 cursor-pointer hover:text-white" onClick={() => setActiveTab('dashboard')} />
            <Circle className="w-4 h-4 cursor-pointer hover:text-white" onClick={() => setActiveTab('dashboard')} />
            <Square className="w-4 h-4 cursor-pointer hover:text-white" />
          </div>

        </div>
      </div>

    </div>
  );
};
