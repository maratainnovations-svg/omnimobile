import React, { useState, useEffect, useRef } from 'react';
import { useEmulator, formatDisplayUrl } from '../context/EmulatorContext';
import { POPULAR_BOOKMARKS } from '../utils/mockData';
import { BrowserStartPage } from './BrowserStartPage';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Lock,
  Plus,
  X,
  PlusSquare,
  WifiOff,
  Maximize2,
  Bookmark,
  Search
} from 'lucide-react';

interface EmbeddedMobileBrowserProps {
  platform: 'ios' | 'android';
  onCloseToHome: () => void;
}

export const EmbeddedMobileBrowser: React.FC<EmbeddedMobileBrowserProps> = ({ platform, onCloseToHome }) => {
  const {
    browserTabs,
    activeBrowserTabId,
    setActiveBrowserTabId,
    createBrowserTab,
    closeBrowserTab,
    navigateTab,
    markTabLoaded,
    goBackTab,
    goForwardTab,
    refreshTab,
    homeTab,
    installPwaApp,
    settings,
    setActiveTab,
    updateBrowserTab,
  } = useEmulator();

  const activeTab = browserTabs.find(t => t.id === activeBrowserTabId) || browserTabs[0];
  const [urlInput, setUrlInput] = useState(formatDisplayUrl(activeTab.url));
  const [showTabSwitcher, setShowTabSwitcher] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [touchPos, setTouchPos] = useState<{ x: number; y: number; active: boolean } | null>(null);
  const [pwaInstalledToast, setPwaInstalledToast] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (document.activeElement !== urlInputRef.current) {
      setUrlInput(formatDisplayUrl(activeTab.url));
    }
  }, [activeTab.url, activeTab.id]);

  // Listen to link-click / search-submit navigation messages from /api/proxy & /api/search
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'omnimobile-navigate' && typeof event.data.url === 'string') {
        navigateTab(activeTab.id, event.data.url);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeTab.id, navigateTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTab(activeTab.id, urlInput);
    setShowBookmarks(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!settings.touchSimulation || !viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    setTouchPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: e.buttons === 1,
    });
  };

  const handleAddPwa = () => {
    if (activeTab.url.startsWith('home://')) return;
    installPwaApp(activeTab.url, activeTab.title, platform);
    setPwaInstalledToast(true);
    setTimeout(() => setPwaInstalledToast(false), 2500);
  };

  const isOffline = settings.networkType === 'Offline';
  const uaMode = activeTab.userAgentMode || platform;
  const isHome = activeTab.url.startsWith('home://');
  const isSearch = activeTab.url.includes('google.com/search');
  const effectiveLoadedUrl = activeTab.loadedUrl || activeTab.url;
  const isLoadedHome = effectiveLoadedUrl.startsWith('home://');
  const shouldDirect = !isLoadedHome && (activeTab.embedMode === 'direct' || (activeTab.embedMode === 'auto' && activeTab.useDirectEmbed));
  const iframeSrc = isLoadedHome
    ? `/api/home?theme=${settings.darkMode ? 'dark' : 'light'}`
    : shouldDirect
    ? effectiveLoadedUrl
    : `/api/proxy?url=${encodeURIComponent(effectiveLoadedUrl)}&ua=${uaMode}&_r=${activeTab.reloadNonce}`;

  const isDark = settings.darkMode;

  return (
    <div
      className={`flex-1 flex flex-col h-full overflow-hidden relative ${
        isDark ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'
      }`}
    >
      {/* Android Chrome Top Omnibox */}
      {platform === 'android' && (
        <div className={`px-2.5 pt-2 pb-2 border-b space-y-1.5 z-20 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
          <form onSubmit={handleSubmit} className="flex items-center space-x-1.5">
            <div className={`flex-1 flex items-center rounded-full px-3 py-1.5 text-xs ${isDark ? 'bg-slate-950 border border-slate-800' : 'bg-white border border-slate-300'}`}>
              {isSearch ? (
                <Search className="w-3 h-3 text-indigo-400 mr-1.5 shrink-0" />
              ) : (
                <Lock className="w-3 h-3 text-emerald-500 mr-1.5 shrink-0" />
              )}
              <input
                ref={platform === 'android' ? urlInputRef : undefined}
                type="text"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                onFocus={e => e.currentTarget.select()}
                className="w-full bg-transparent focus:outline-none text-[11px] font-mono"
                placeholder="Search Google or enter URL"
              />
              <button
                type="submit"
                className="ml-1.5 px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-semibold shrink-0"
              >
                Go
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowTabSwitcher(!showTabSwitcher)}
              className={`w-6 h-6 rounded-md border text-[10px] font-bold flex items-center justify-center ${
                isDark ? 'border-slate-600 text-slate-200' : 'border-slate-400 text-slate-700'
              }`}
              title="Browser Tabs"
            >
              {browserTabs.length}
            </button>
            <button
              type="button"
              onClick={() => setShowBookmarks(!showBookmarks)}
              className="p-1 rounded-md hover:bg-slate-800/30"
              title="Bookmarks"
            >
              <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          </form>

          <div className="flex items-center justify-between px-1 text-slate-400">
            <div className="flex items-center space-x-2">
              <button type="button" disabled={!activeTab.canGoBack} onClick={() => goBackTab(activeTab.id)} className="p-1 disabled:opacity-30 hover:text-indigo-400" title="Back">
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button type="button" disabled={!activeTab.canGoForward} onClick={() => goForwardTab(activeTab.id)} className="p-1 disabled:opacity-30 hover:text-indigo-400" title="Forward">
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => refreshTab(activeTab.id)} className="p-1 hover:text-indigo-400" title="Refresh">
                <RotateCw className={`w-3.5 h-3.5 ${activeTab.isLoading ? 'animate-spin text-indigo-400' : ''}`} />
              </button>
              <button type="button" onClick={() => homeTab(activeTab.id)} className="p-1 hover:text-indigo-400" title="Home">
                <Home className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center space-x-1.5">
              {!isHome && (
                <button
                  type="button"
                  onClick={() =>
                    updateBrowserTab(activeTab.id, {
                      embedMode: shouldDirect ? 'proxy' : 'direct',
                      isLoading: true,
                      reloadNonce: activeTab.reloadNonce + 1,
                    })
                  }
                  className="text-[10px] px-2 py-0.5 rounded bg-slate-800/60 hover:bg-indigo-600 hover:text-white"
                  title="Switch between Direct & Proxy rendering"
                >
                  {shouldDirect ? 'Direct' : 'Proxy'}
                </button>
              )}
              <button
                type="button"
                onClick={handleAddPwa}
                className="text-[10px] px-2 py-0.5 rounded bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white flex items-center space-x-1"
                title="Install as Web App"
              >
                <PlusSquare className="w-3 h-3" />
                <span>PWA</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('browser')}
                className="p-1 hover:text-indigo-400"
                title="Open Full Browser"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS Top Minimal Bar */}
      {platform === 'ios' && (
        <div className={`px-3 py-1.5 flex items-center justify-between text-[10px] border-b ${isDark ? 'bg-slate-900/90 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
          <button onClick={onCloseToHome} className="text-sky-400 font-semibold">Done</button>
          <span className="truncate max-w-[160px] font-medium">{activeTab.title}</span>
          <div className="flex items-center space-x-2">
            {!isHome && (
              <button
                onClick={() =>
                  updateBrowserTab(activeTab.id, {
                    embedMode: shouldDirect ? 'proxy' : 'direct',
                    isLoading: true,
                    reloadNonce: activeTab.reloadNonce + 1,
                  })
                }
                className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
              >
                {shouldDirect ? 'Direct' : 'Proxy'}
              </button>
            )}
            <button onClick={() => setActiveTab('browser')} className="text-sky-400" title="Expand">
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Bookmarks Quick Drawer */}
      {showBookmarks && (
        <div className={`p-3 border-b text-xs space-y-2 z-30 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
          <div className="flex items-center justify-between font-semibold text-[11px]">
            <span>Quick Bookmarks</span>
            <button onClick={() => setShowBookmarks(false)}><X className="w-3.5 h-3.5" /></button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {POPULAR_BOOKMARKS.map(b => (
              <button
                key={b.url}
                onClick={() => { navigateTab(activeTab.id, b.url); setShowBookmarks(false); }}
                className={`p-1.5 rounded-lg text-[10px] flex items-center space-x-1 truncate ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white border border-slate-200 hover:bg-slate-100'}`}
              >
                <span>{b.icon}</span>
                <span className="truncate">{b.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tab Switcher Overlay */}
      {showTabSwitcher && (
        <div className={`absolute inset-0 z-40 p-3 flex flex-col ${isDark ? 'bg-slate-950/95' : 'bg-slate-100/95'} backdrop-blur-md`}>
          <div className="flex items-center justify-between pb-3">
            <span className="font-bold text-sm">Open Tabs ({browserTabs.length})</span>
            <div className="flex items-center space-x-2">
              <button onClick={() => { createBrowserTab(); setShowTabSwitcher(false); }} className="p-1.5 rounded-lg bg-indigo-600 text-white">
                <Plus className="w-4 h-4" />
              </button>
              <button onClick={() => setShowTabSwitcher(false)} className="p-1.5 rounded-lg bg-slate-800 text-slate-300">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 overflow-y-auto flex-1">
            {browserTabs.map(tab => (
              <div
                key={tab.id}
                onClick={() => { setActiveBrowserTabId(tab.id); setShowTabSwitcher(false); }}
                className={`p-3 rounded-2xl border cursor-pointer flex flex-col justify-between h-28 ${
                  tab.id === activeTab.id
                    ? 'border-indigo-500 bg-indigo-600/20'
                    : isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold truncate">{tab.title}</span>
                  {browserTabs.length > 1 && (
                    <button
                      onClick={(e) => { e.stopPropagation(); closeBrowserTab(tab.id); }}
                      className="p-0.5 rounded hover:bg-rose-500/20 text-rose-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <span className="text-[9px] text-slate-400 truncate font-mono">{tab.url}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PWA Toast */}
      {pwaInstalledToast && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
          Added Web App to Home Screen
        </div>
      )}

      {/* Main Web Viewport */}
      <div
        ref={viewportRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTouchPos(null)}
        className="flex-1 relative bg-white overflow-hidden"
      >
        {activeTab.isLoading && !isOffline && (
          <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-200/40 z-30 pointer-events-none overflow-hidden">
            <div className="h-full w-full bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-400 animate-pulse" />
          </div>
        )}

        {isOffline ? (
          <div className={`w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 ${isDark ? 'bg-slate-950 text-slate-200' : 'bg-slate-50 text-slate-800'}`}>
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
              <WifiOff className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm">You Are Offline</h3>
            <p className="text-xs text-slate-400 max-w-[240px]">
              Network mode is Offline. Switch to 5G, 4G, or Wi-Fi in Controls to browse.
            </p>
            <button onClick={() => refreshTab(activeTab.id)} className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
              Try Again
            </button>
          </div>
        ) : isLoadedHome ? (
          <BrowserStartPage
            darkMode={isDark}
            onNavigate={(url) => navigateTab(activeTab.id, url)}
          />
        ) : (
          <iframe
            key={`${activeTab.id}-${activeTab.reloadNonce}`}
            src={iframeSrc}
            title={activeTab.title}
            onLoad={() => markTabLoaded(activeTab.id)}
            className="w-full h-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
          />
        )}

        {settings.touchSimulation && touchPos && (
          <div
            className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-transform duration-75 z-30 ${
              touchPos.active
                ? 'w-7 h-7 bg-indigo-500/30 border-indigo-400 scale-90'
                : 'w-5 h-5 bg-slate-400/20 border-slate-300/70'
            }`}
            style={{ left: `${touchPos.x}px`, top: `${touchPos.y}px` }}
          />
        )}
      </div>

      {/* iOS Safari Bottom Address & Controls Bar */}
      {platform === 'ios' && (
        <div className={`px-3 pt-2 pb-4 border-t space-y-2 z-20 ${isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-slate-100/95 border-slate-200'} backdrop-blur-xl`}>
          <form onSubmit={handleSubmit} className={`flex items-center rounded-xl px-2.5 py-1.5 ${isDark ? 'bg-slate-800 text-white' : 'bg-white border border-slate-300 text-slate-900'}`}>
            {isSearch ? (
              <Search className="w-3 h-3 text-sky-400 mr-1.5 shrink-0" />
            ) : (
              <Lock className="w-3 h-3 text-emerald-400 mr-1.5 shrink-0" />
            )}
            <input
              ref={platform === 'ios' ? urlInputRef : undefined}
              type="text"
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              onFocus={e => e.currentTarget.select()}
              className="w-full bg-transparent text-[11px] focus:outline-none font-mono"
              placeholder="Search Google or enter website"
            />
            <button type="submit" className="ml-1.5 px-2 py-0.5 rounded-lg bg-sky-600 text-white text-[10px] font-semibold shrink-0">
              Go
            </button>
          </form>

          <div className="flex items-center justify-between px-2 text-sky-400">
            <button type="button" disabled={!activeTab.canGoBack} onClick={() => goBackTab(activeTab.id)} className="p-1 disabled:opacity-30" title="Back">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button type="button" disabled={!activeTab.canGoForward} onClick={() => goForwardTab(activeTab.id)} className="p-1 disabled:opacity-30" title="Forward">
              <ArrowRight className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => refreshTab(activeTab.id)} className="p-1" title="Refresh">
              <RotateCw className={`w-4 h-4 ${activeTab.isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button type="button" onClick={handleAddPwa} className="p-1" title="Add to Home Screen (PWA)">
              <PlusSquare className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setShowBookmarks(!showBookmarks)} className="p-1" title="Bookmarks">
              <Bookmark className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => homeTab(activeTab.id)} className="p-1" title="Home">
              <Home className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setShowTabSwitcher(!showTabSwitcher)} className="w-5 h-5 rounded border border-sky-400 text-[10px] font-bold flex items-center justify-center" title="Tabs">
              {browserTabs.length}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
