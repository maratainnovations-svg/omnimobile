import React, { useState, useEffect, useRef } from 'react';
import { useEmulator, formatDisplayUrl } from '../context/EmulatorContext';
import { POPULAR_BOOKMARKS } from '../utils/mockData';
import { BrowserStartPage } from './BrowserStartPage';
import {
  Globe,
  RotateCw,
  ArrowLeft,
  ArrowRight,
  Home,
  Plus,
  X,
  Bookmark,
  Shield,
  Smartphone,
  Monitor,
  ExternalLink,
  Maximize2,
  Minimize2,
  PlusSquare,
  WifiOff,
  Check,
  Search
} from 'lucide-react';

export const BrowserView: React.FC = () => {
  const {
    browserTabs,
    activeBrowserTabId,
    createBrowserTab,
    closeBrowserTab,
    updateBrowserTab,
    setActiveBrowserTabId,
    navigateTab,
    markTabLoaded,
    goBackTab,
    goForwardTab,
    refreshTab,
    homeTab,
    installPwaApp,
    openUrlInDevice,
    activeOS,
    settings,
  } = useEmulator();

  const activeTab = browserTabs.find(t => t.id === activeBrowserTabId) || browserTabs[0];
  const [inputUrl, setInputUrl] = useState(formatDisplayUrl(activeTab.url));
  const [isDesktopMode, setIsDesktopMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pwaToast, setPwaToast] = useState(false);
  const [touchPos, setTouchPos] = useState<{ x: number; y: number; active: boolean } | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setInputUrl(formatDisplayUrl(activeTab.url));
    }
  }, [activeTab.url, activeTab.id]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'omnimobile-navigate' && typeof event.data.url === 'string') {
        navigateTab(activeTab.id, event.data.url);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeTab.id, navigateTab]);

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTab(activeTab.id, inputUrl);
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

  const handleInstallPwa = () => {
    if (activeTab.url.startsWith('home://')) return;
    installPwaApp(activeTab.url, activeTab.title, activeOS);
    setPwaToast(true);
    setTimeout(() => setPwaToast(false), 2500);
  };

  const isOffline = settings.networkType === 'Offline';
  const effectiveUa = isDesktopMode ? 'desktop' : activeTab.userAgentMode;
  const isHome = activeTab.url.startsWith('home://');
  const isSearch = activeTab.url.includes('google.com/search');
  const effectiveLoadedUrl = activeTab.loadedUrl || activeTab.url;
  const isLoadedHome = effectiveLoadedUrl.startsWith('home://');
  const shouldDirect = !isLoadedHome && (activeTab.embedMode === 'direct' || (activeTab.embedMode === 'auto' && activeTab.useDirectEmbed));
  const iframeSrc = isLoadedHome
    ? `/api/home?theme=${settings.darkMode ? 'dark' : 'light'}`
    : shouldDirect
    ? effectiveLoadedUrl
    : `/api/proxy?url=${encodeURIComponent(effectiveLoadedUrl)}&ua=${effectiveUa}&_r=${activeTab.reloadNonce}`;

  return (
    <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-4 flex flex-col' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5'} animate-fadeIn`}>

      {/* Browser Top Bar & Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3.5 shrink-0">

        {/* Tabs bar */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-slate-800">
          {browserTabs.map((tab) => {
            const isActive = tab.id === activeBrowserTabId;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveBrowserTabId(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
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
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="New Tab"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Controls & URL / Search Bar */}
        <form onSubmit={handleNavigate} className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1">
            <button
              type="button"
              disabled={!activeTab.canGoBack}
              onClick={() => goBackTab(activeTab.id)}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 transition-colors"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!activeTab.canGoForward}
              onClick={() => goForwardTab(activeTab.id)}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 transition-colors"
              title="Forward"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => refreshTab(activeTab.id)}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Refresh"
            >
              <RotateCw className={`w-4 h-4 ${activeTab.isLoading ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => homeTab(activeTab.id)}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Home"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 min-w-[220px] relative flex items-center">
            {isSearch ? (
              <Search className="absolute left-3.5 w-4 h-4 text-indigo-400" />
            ) : (
              <Shield className="absolute left-3.5 w-4 h-4 text-emerald-400" />
            )}
            <input
              ref={inputRef}
              type="text"
              value={inputUrl}
              onChange={e => setInputUrl(e.target.value)}
              onFocus={e => e.currentTarget.select()}
              placeholder="Search Google or enter any URL (e.g. bookings.mstudiosph.workers.dev)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono shadow-inner"
            />
          </div>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-md shadow-indigo-600/30"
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
                onClick={() => navigateTab(activeTab.id, b.url)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center space-x-1 whitespace-nowrap"
              >
                <span>{b.icon}</span>
                <span>{b.name}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isHome && (
              <button
                onClick={() =>
                  updateBrowserTab(activeTab.id, {
                    embedMode: shouldDirect ? 'proxy' : 'direct',
                    isLoading: true,
                    reloadNonce: activeTab.reloadNonce + 1,
                  })
                }
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
                title="Switch between Direct Embed and Proxy Mode"
              >
                Mode: {shouldDirect ? 'Direct' : 'Proxy'}
              </button>
            )}

            <button
              onClick={handleInstallPwa}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-medium transition-colors"
              title="Add Web App to Home Screen"
            >
              {pwaToast ? <Check className="w-3.5 h-3.5" /> : <PlusSquare className="w-3.5 h-3.5" />}
              <span>{pwaToast ? 'Added to Home' : 'Install PWA'}</span>
            </button>

            <button
              onClick={() => openUrlInDevice(activeTab.url, activeOS)}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
              <span>Open in {activeOS === 'ios' ? 'iPhone' : 'Android'}</span>
            </button>

            <button
              onClick={() => setIsDesktopMode(!isDesktopMode)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-medium transition-colors ${
                isDesktopMode ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {isDesktopMode ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              <span>{isDesktopMode ? 'Desktop' : 'Mobile'}</span>
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Browser'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {!isHome && (
              <a
                href={activeTab.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
                title="Open Original URL in New Tab"
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Browser Viewport Frame */}
      <div className={`flex justify-center ${isFullscreen ? 'flex-1 mt-4 overflow-hidden' : ''}`}>
        <div
          ref={viewportRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTouchPos(null)}
          className={`bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl transition-all relative ${
            isFullscreen
              ? 'w-full h-full rounded-2xl'
              : isDesktopMode
              ? 'w-full max-w-6xl h-[700px] rounded-3xl'
              : 'w-[414px] h-[760px] border-4 border-slate-800 rounded-[44px]'
          }`}
        >
          <div className="w-full h-full bg-white relative flex flex-col">
            {activeTab.isLoading && !isOffline && (
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-slate-200/40 z-20 pointer-events-none overflow-hidden">
                <div className="h-full w-full bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-400 animate-pulse" />
              </div>
            )}

            {isOffline ? (
              <div className="w-full h-full bg-slate-950 text-white flex flex-col items-center justify-center p-8 text-center space-y-3">
                <WifiOff className="w-10 h-10 text-rose-400" />
                <h3 className="font-bold text-lg">Offline Mode Enabled</h3>
                <p className="text-xs text-slate-400 max-w-xs">
                  Network condition is set to Offline in Device Settings. Switch back to 5G, 4G, or Wi-Fi to browse.
                </p>
                <button
                  onClick={() => refreshTab(activeTab.id)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-xs font-semibold"
                >
                  Retry Connection
                </button>
              </div>
            ) : isLoadedHome ? (
              <BrowserStartPage
                darkMode={settings.darkMode}
                onNavigate={(url) => navigateTab(activeTab.id, url)}
              />
            ) : (
              <iframe
                key={`${activeTab.id}-${activeTab.reloadNonce}`}
                src={iframeSrc}
                title={activeTab.title}
                onLoad={() => markTabLoaded(activeTab.id)}
                className="w-full h-full border-0 flex-1 bg-white"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
              />
            )}

            {settings.touchSimulation && touchPos && (
              <div
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-transform duration-75 z-30 ${
                  touchPos.active
                    ? 'w-7 h-7 bg-indigo-500/30 border-indigo-400 scale-90'
                    : 'w-5 h-5 bg-slate-400/20 border-slate-400/70'
                }`}
                style={{ left: `${touchPos.x}px`, top: `${touchPos.y}px` }}
              />
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
