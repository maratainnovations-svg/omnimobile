import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { POPULAR_BOOKMARKS } from '../utils/mockData';
import { 
  Globe, 
  Search, 
  RotateCw, 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  X, 
  Bookmark, 
  Shield, 
  Smartphone, 
  Monitor, 
  ExternalLink 
} from 'lucide-react';

export const BrowserView: React.FC = () => {
  const { browserTabs, activeBrowserTabId, createBrowserTab, closeBrowserTab, updateBrowserTab, setActiveBrowserTabId, addLog } = useEmulator();
  const [inputUrl, setInputUrl] = useState('');
  const [isDesktopMode, setIsDesktopMode] = useState(false);

  const activeTab = browserTabs.find(t => t.id === activeBrowserTabId) || browserTabs[0];

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    let target = inputUrl.trim();
    if (!target) return;
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      if (target.includes('.') && !target.includes(' ')) {
        target = `https://${target}`;
      } else {
        target = `https://www.google.com/search?q=${encodeURIComponent(target)}`;
      }
    }
    updateBrowserTab(activeTab.id, { url: target, title: target, isLoading: true });
    addLog('info', `Browser navigating to: ${target}`, 'browser');
    setTimeout(() => {
      updateBrowserTab(activeTab.id, { isLoading: false });
    }, 500);
  };

  const handleBookmarkClick = (url: string) => {
    updateBrowserTab(activeTab.id, { url, title: url, isLoading: true });
    addLog('info', `Browser opening bookmark: ${url}`, 'browser');
    setTimeout(() => {
      updateBrowserTab(activeTab.id, { isLoading: false });
    }, 400);
  };

  const proxyUrl = `/api/proxy?url=${encodeURIComponent(activeTab.url)}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">
      
      {/* Browser Top Bar & Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        
        {/* Tabs bar */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-slate-800">
          {browserTabs.map((tab) => {
            const isActive = tab.id === activeBrowserTabId;
            return (
              <div
                key={tab.id}
                onClick={() => { setActiveBrowserTabId(tab.id); setInputUrl(tab.url); }}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span className="truncate max-w-[140px]">{tab.title || tab.url}</span>
                {browserTabs.length > 1 && (
                  <button
                    onClick={(e) => { e.stopPropagation(); closeBrowserTab(tab.id); }}
                    className="p-0.5 rounded-full hover:bg-black/20"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            onClick={() => createBrowserTab()}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="New Tab"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Controls & URL Bar */}
        <form onSubmit={handleNavigate} className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <button type="button" className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button type="button" className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              type="button" 
              onClick={() => {
                updateBrowserTab(activeTab.id, { isLoading: true });
                setTimeout(() => updateBrowserTab(activeTab.id, { isLoading: false }), 400);
              }}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <RotateCw className={`w-4 h-4 ${activeTab.isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="flex-1 relative flex items-center">
            <Shield className="absolute left-3.5 w-4 h-4 text-emerald-400" />
            <input
              type="text"
              value={inputUrl || activeTab.url}
              onChange={e => setInputUrl(e.target.value)}
              placeholder="Enter URL (e.g. https://www.google.com)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono shadow-inner"
            />
          </div>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-md shadow-indigo-600/30"
          >
            Go
          </button>
        </form>

        {/* Bookmarks & Viewport Options */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs border-t border-slate-800">
          <div className="flex items-center space-x-2 overflow-x-auto">
            <span className="text-slate-400 flex items-center space-x-1">
              <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
              <span>Bookmarks:</span>
            </span>
            {POPULAR_BOOKMARKS.map(b => (
              <button
                key={b.url}
                onClick={() => handleBookmarkClick(b.url)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center space-x-1 whitespace-nowrap shadow-sm"
              >
                <span>{b.icon}</span>
                <span>{b.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            <a 
              href={activeTab.url} 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
              <span>Open Direct</span>
            </a>

            <button
              onClick={() => setIsDesktopMode(!isDesktopMode)}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl font-medium transition-colors ${
                isDesktopMode ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {isDesktopMode ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              <span>{isDesktopMode ? 'Desktop View' : 'Mobile View'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Browser Viewport Frame */}
      <div className="flex justify-center">
        <div className={`bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl transition-all ${
          isDesktopMode ? 'w-full max-w-6xl h-[700px]' : 'w-[414px] h-[780px] border-4 border-slate-800 rounded-[44px]'
        }`}>
          <div className="w-full h-full bg-white relative flex flex-col">
            
            {activeTab.isLoading ? (
              <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-sm flex items-center justify-center z-20">
                <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : null}

            {/* Embedded Web View via Proxy */}
            <iframe
              key={proxyUrl}
              src={proxyUrl}
              title={activeTab.title}
              className="w-full h-full border-0 flex-1"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />

          </div>
        </div>
      </div>

    </div>
  );
};
