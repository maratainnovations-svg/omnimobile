import React from 'react';
import { useEmulator } from '../context/EmulatorContext';
import {
  Smartphone,
  LayoutDashboard,
  Apple,
  Cpu,
  Grid,
  Globe,
  Settings as SettingsIcon,
  Terminal,
  Moon,
  Sun,
  ShieldCheck
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, activeOS, settings, updateSettings, runtimeStatus } = useEmulator();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ios', label: 'iOS Emulator', icon: Apple },
    { id: 'android', label: 'Android Emulator', icon: Cpu },
    { id: 'apps', label: 'Installed Apps', icon: Grid },
    { id: 'browser', label: 'Browser', icon: Globe },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
    { id: 'devtools', label: 'DevTools', icon: Terminal },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo & Brand */}
          <button
            type="button"
            className="flex items-center space-x-2.5 cursor-pointer whitespace-nowrap shrink-0 text-left"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow">
              <Smartphone className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">
              OmniMobile
            </span>
          </button>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-3 shrink-0">
            <span className="hidden lg:inline text-xs text-slate-400 whitespace-nowrap">
              {activeOS === 'ios' ? 'iOS' : 'Android'} · {runtimeStatus.connected ? 'Remote VM' : 'Browser Sandbox'}
            </span>

            <button
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
              title="Toggle OS Dark/Light Theme"
            >
              {settings.darkMode ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Sub Bar */}
      <div className="md:hidden flex overflow-x-auto px-2 py-2 bg-slate-950 border-t border-slate-800 space-x-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                isActive ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
