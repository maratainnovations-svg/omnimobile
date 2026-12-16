/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EmulatorProvider, useEmulator } from './context/EmulatorContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { IosEmulator } from './components/IosEmulator';
import { AndroidEmulator } from './components/AndroidEmulator';
import { InstalledAppsView } from './components/InstalledAppsView';
import { BrowserView } from './components/BrowserView';
import { SettingsView } from './components/SettingsView';
import { DevToolsPanel } from './components/DevToolsPanel';

const MainContent: React.FC = () => {
  const { activeTab, settings } = useEmulator();

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-colors ${settings.darkMode ? 'dark' : ''}`}>
      <Navbar />
      
      <main className="flex-1 pb-16">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'ios' && <IosEmulator />}
        {activeTab === 'android' && <AndroidEmulator />}
        {activeTab === 'apps' && <InstalledAppsView />}
        {activeTab === 'browser' && <BrowserView />}
        {activeTab === 'settings' && <SettingsView />}
        {activeTab === 'devtools' && <DevToolsPanel />}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <EmulatorProvider>
      <MainContent />
    </EmulatorProvider>
  );
}
