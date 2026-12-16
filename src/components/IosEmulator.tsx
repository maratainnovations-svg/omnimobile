import React, { useState, useEffect } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { AppRunnerModal } from './AppRunnerModal';
import { 
  Wifi, 
  Battery, 
  Signal, 
  Compass, 
  MessageSquare, 
  Image as ImageIcon, 
  Calculator, 
  Settings, 
  FileText, 
  ShoppingBag,
  RotateCw,
  Volume2,
  VolumeX,
  Power
} from 'lucide-react';

export const IosEmulator: React.FC = () => {
  const { currentDevice, settings, updateSettings, installedApps, setRunningApp, setActiveTab, notifications, dismissNotification } = useEmulator();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [showControlCenter, setShowControlCenter] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [dynamicIslandExpanded, setDynamicIslandExpanded] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const iosApps = installedApps.filter(app => app.platform === 'ios' || app.category === 'browser' || !app.isSystem);

  const handleAppClick = (app: any) => {
    if (app.packageName.includes('safari') || app.category === 'browser') {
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
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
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
        
        {/* Hardware Buttons Simulation */}
        <div className="absolute -left-[18px] top-32 w-1.5 h-12 bg-slate-800 rounded-l-md"></div>
        <div className="absolute -left-[18px] top-48 w-1.5 h-12 bg-slate-800 rounded-l-md"></div>
        <div className="absolute -right-[18px] top-36 w-1.5 h-16 bg-slate-800 rounded-r-md"></div>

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
          
          {/* iOS Status Bar */}
          <div className="absolute top-0 left-0 right-0 h-11 px-6 flex items-center justify-between text-white text-xs font-medium z-40 select-none">
            <span className="font-semibold">{currentTime}</span>
            
            {/* Dynamic Island */}
            {currentDevice.hasDynamicIsland && (
              <div 
                onClick={() => setDynamicIslandExpanded(!dynamicIslandExpanded)}
                className={`absolute left-1/2 -translate-x-1/2 top-2 bg-black rounded-full transition-all duration-300 cursor-pointer flex items-center justify-center text-white ${
                  dynamicIslandExpanded ? 'w-48 h-9 px-4 shadow-lg' : 'w-28 h-7'
                }`}
              >
                {dynamicIslandExpanded ? (
                  <div className="flex items-center justify-between w-full text-[11px]">
                    <span className="text-indigo-400 font-bold">OmniMobile</span>
                    <span className="animate-pulse text-emerald-400">Active</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full px-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-900"></div>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <div className="flex items-center space-x-0.5">
                <span className="text-[10px] font-bold">{settings.batteryLevel}%</span>
                <Battery className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
          </div>

          {/* iOS Home Screen Background Wallpaper */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-950 z-0">
            <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]"></div>
          </div>

          {/* App Runner Modal overlay */}
          <AppRunnerModal />

          {/* Main Home Screen Grid */}
          <div className="relative z-10 flex-1 px-6 pt-16 pb-10 flex flex-col justify-between overflow-y-auto">
            
            {/* App Grid */}
            <div className="grid grid-cols-4 gap-6 pt-4">
              {iosApps.map((app) => (
                <div 
                  key={app.id} 
                  onClick={() => handleAppClick(app)}
                  className="group flex flex-col items-center space-y-1.5 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-600/50 shadow-lg flex items-center justify-center text-white text-xl font-bold group-hover:scale-105 transition-transform">
                    {app.icon ? (
                      <img src={app.icon} alt={app.name} className="w-full h-full object-cover rounded-2xl" />
                    ) : app.packageName.includes('safari') ? (
                      <Compass className="w-7 h-7 text-sky-400" />
                    ) : app.packageName.includes('sms') ? (
                      <MessageSquare className="w-7 h-7 text-emerald-400" />
                    ) : app.packageName.includes('photos') ? (
                      <ImageIcon className="w-7 h-7 text-amber-400" />
                    ) : app.packageName.includes('calculator') ? (
                      <Calculator className="w-7 h-7 text-indigo-400" />
                    ) : (
                      <span className="text-indigo-300">{app.name.charAt(0)}</span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-200 text-center tracking-tight drop-shadow truncate max-w-[64px]">
                    {app.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Dock */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-3 flex items-center justify-around shadow-2xl">
              <div onClick={() => setActiveTab('browser')} className="w-12 h-12 rounded-2xl bg-sky-600 flex items-center justify-center text-white shadow cursor-pointer hover:scale-105 transition-transform">
                <Compass className="w-6 h-6" />
              </div>
              <div onClick={() => setRunningApp(installedApps[0])} className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow cursor-pointer hover:scale-105 transition-transform">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div onClick={() => setActiveTab('settings')} className="w-12 h-12 rounded-2xl bg-slate-700 flex items-center justify-center text-white shadow cursor-pointer hover:scale-105 transition-transform">
                <Settings className="w-6 h-6" />
              </div>
              <div onClick={() => setActiveTab('apps')} className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center text-white shadow cursor-pointer hover:scale-105 transition-transform">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* iOS Home Indicator Bar */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/60 rounded-full z-40 pointer-events-none"></div>

        </div>
      </div>

    </div>
  );
};
