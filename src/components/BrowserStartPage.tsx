import React, { useState } from 'react';
import { GoogleGLogoSvg } from './MobileOsIcons';
import { Search, ArrowRight } from 'lucide-react';

interface BrowserStartPageProps {
  darkMode: boolean;
  onNavigate: (url: string) => void;
}

const START_SHORTCUTS = [
  { name: 'Google', url: 'https://www.google.com/webhp?igu=1', badge: 'G', bg: 'bg-blue-600' },
  { name: 'GitHub', url: 'https://github.com', badge: 'GH', bg: 'bg-indigo-600' },
  { name: 'Hacker News', url: 'https://news.ycombinator.com', badge: 'Y', bg: 'bg-orange-500' },
  { name: 'Wikipedia', url: 'https://en.wikipedia.org', badge: 'W', bg: 'bg-slate-600' },
  { name: 'MDN Docs', url: 'https://developer.mozilla.org', badge: 'M', bg: 'bg-sky-600' },
  { name: 'Tailwind', url: 'https://tailwindcss.com', badge: 'TW', bg: 'bg-teal-600' },
];

export const BrowserStartPage: React.FC<BrowserStartPageProps> = ({ darkMode, onNavigate }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onNavigate(trimmed);
  };

  return (
    <div
      className={`w-full h-full overflow-y-auto flex flex-col justify-center px-5 py-6 ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <div className="max-w-sm w-full mx-auto space-y-6">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-indigo-600/15 border border-indigo-500/25 mb-1">
            <GoogleGLogoSvg className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold tracking-tight">Mobile Browser</h2>
          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Search Google or enter any website URL
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div
            className={`flex-1 flex items-center rounded-2xl px-3.5 py-2.5 border ${
              darkMode
                ? 'bg-slate-900 border-slate-800 text-white'
                : 'bg-white border-slate-200 text-slate-900 shadow-sm'
            }`}
          >
            <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search web or type domain"
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center shrink-0 transition-colors"
            title="Go"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="space-y-2.5">
          <div className={`text-[11px] font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Quick Shortcuts
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {START_SHORTCUTS.map(item => (
              <button
                key={item.url}
                type="button"
                onClick={() => onNavigate(item.url)}
                className={`p-3 rounded-2xl border flex flex-col items-center justify-center space-y-2 transition-colors ${
                  darkMode
                    ? 'bg-slate-900 border-slate-800 hover:border-indigo-500/60'
                    : 'bg-white border-slate-200 hover:border-indigo-500/60 shadow-sm'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl ${item.bg} text-white font-bold text-xs flex items-center justify-center`}>
                  {item.badge}
                </div>
                <span className="text-[11px] font-medium truncate max-w-full">{item.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
