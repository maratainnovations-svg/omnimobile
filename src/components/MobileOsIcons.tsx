import React from 'react';
import { InstalledApp } from '../types';

export const GoogleGLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

export const IosSignalBarsSvg: React.FC<{ offline?: boolean }> = ({ offline }) => (
  <svg viewBox="0 0 18 12" className={`w-[15px] h-[11px] ${offline ? 'opacity-30' : ''}`} fill="currentColor" aria-hidden="true">
    <rect x="1" y="8" width="2.6" height="3.5" rx="0.9" />
    <rect x="5.2" y="5.8" width="2.6" height="5.7" rx="0.9" />
    <rect x="9.4" y="3.4" width="2.6" height="8.1" rx="0.9" />
    <rect x="13.6" y="1" width="2.6" height="10.5" rx="0.9" />
  </svg>
);

export const IosBatteryPillSvg: React.FC<{ level: number; charging?: boolean }> = ({ level, charging }) => {
  const clamped = Math.max(5, Math.min(100, level));
  const fillColor = charging ? '#34C759' : clamped <= 20 ? '#FF3B30' : 'currentColor';
  return (
    <div className="flex items-center space-x-1">
      <div className="relative w-[25px] h-[12.5px] rounded-[3.8px] border border-current/45 p-[1.5px] flex items-center">
        <div
          className="h-full rounded-[2px] transition-all"
          style={{ width: `${clamped}%`, backgroundColor: fillColor }}
        />
        {charging && (
          <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 absolute inset-0 m-auto text-white drop-shadow" fill="currentColor" aria-hidden="true">
            <path d="M6.8 1L2.6 6.8h3.1L5.1 11l4.3-5.8H6.3L6.8 1z" />
          </svg>
        )}
      </div>
      <div className="w-[1.8px] h-[4.5px] rounded-r-full bg-current/45 -ml-0.5" />
    </div>
  );
};

export const AndroidSignalTriangleSvg: React.FC<{ offline?: boolean }> = ({ offline }) => (
  <svg viewBox="0 0 14 14" className={`w-[12px] h-[12px] ${offline ? 'opacity-30' : ''}`} fill="currentColor" aria-hidden="true">
    <path d="M1.5 12.5h11V1.5L1.5 12.5z" />
  </svg>
);

export const AndroidBatterySvg: React.FC<{ level: number; charging?: boolean; isSamsung?: boolean }> = ({
  level,
  charging,
  isSamsung,
}) => {
  const clamped = Math.max(5, Math.min(100, level));
  const fillColor = charging ? '#34D399' : clamped <= 20 ? '#F87171' : 'currentColor';
  if (isSamsung) {
    // One UI 7 clean horizontal capsule battery
    return (
      <div className="relative w-[24px] h-[12px] rounded-full bg-current/25 overflow-hidden flex items-center justify-center">
        <div
          className="absolute left-0 top-0 bottom-0 transition-all"
          style={{ width: `${clamped}%`, backgroundColor: fillColor }}
        />
        <span className="relative z-10 text-[8px] font-bold leading-none tabular-nums mix-blend-difference text-white">
          {level}
        </span>
      </div>
    );
  }
  // Pixel vertical battery icon
  return (
    <div className="flex items-center space-x-1">
      <span className="text-[10px] font-medium tabular-nums">{level}%</span>
      <svg viewBox="0 0 10 15" className="w-[9px] h-[13px]" aria-hidden="true">
        <rect x="3.2" y="0.5" width="3.6" height="1.5" rx="0.5" fill="currentColor" fillOpacity="0.5" />
        <rect x="1.2" y="2" width="7.6" height="12.2" rx="1.6" fill="currentColor" fillOpacity="0.28" />
        <rect
          x="1.2"
          y={2 + 12.2 * (1 - clamped / 100)}
          width="7.6"
          height={12.2 * (clamped / 100)}
          rx="1.2"
          fill={fillColor}
        />
      </svg>
    </div>
  );
};

export const IosAppIcon: React.FC<{ app: InstalledApp; sizeClass?: string }> = ({ app, sizeClass = 'w-[54px] h-[54px]' }) => {
  const baseClass = `${sizeClass} rounded-[13.5px] shadow-[0_6px_14px_rgba(0,0,0,0.32)] relative overflow-hidden flex items-center justify-center select-none`;

  if (app.icon) {
    return (
      <div className={baseClass}>
        <img src={app.icon} alt={app.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
      </div>
    );
  }

  if (app.packageName.includes('safari')) {
    return (
      <div className={`${baseClass} bg-white`}>
        <svg viewBox="0 0 60 60" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="iosSafariGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#35C3FF" />
              <stop offset="100%" stopColor="#0C66F5" />
            </linearGradient>
          </defs>
          <circle cx="30" cy="30" r="24" fill="url(#iosSafariGrad)" />
          <circle cx="30" cy="30" r="21" fill="none" stroke="white" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="1.5 4" />
          <polygon points="30,30 43,17 34,34" fill="#FF3B30" />
          <polygon points="30,30 17,43 26,26" fill="#FFFFFF" />
          <circle cx="30" cy="30" r="2" fill="#E5E7EB" />
        </svg>
      </div>
    );
  }

  if (app.packageName.includes('MobileSMS')) {
    return (
      <div
        className={baseClass}
        style={{ background: 'linear-gradient(180deg, #65F97A 0%, #0EC640 100%)' }}
      >
        <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
          <path
            fill="#FFFFFF"
            d="M20 7C11.7 7 5 12.6 5 19.5c0 3.7 1.9 7 5 9.2-.3 1.7-1.2 3.3-2.4 4.3 2.4-.1 4.7-.9 6.5-2.1 1.8.5 3.8.8 5.9.8 8.3 0 15-5.6 15-12.5S28.3 7 20 7z"
          />
        </svg>
      </div>
    );
  }

  if (app.packageName.includes('slideshow')) {
    return (
      <div className={`${baseClass} bg-white`}>
        <svg viewBox="0 0 60 60" className="w-11 h-11" aria-hidden="true">
          {[
            { rot: 0, color: '#FF5E3A' },
            { rot: 45, color: '#FF9500' },
            { rot: 90, color: '#FFCC00' },
            { rot: 135, color: '#4CD964' },
            { rot: 180, color: '#34AADC' },
            { rot: 225, color: '#007AFF' },
            { rot: 270, color: '#AF52DE' },
            { rot: 315, color: '#FF2D55' },
          ].map((p) => (
            <rect
              key={p.rot}
              x="25.5"
              y="7"
              width="9"
              height="19"
              rx="4.5"
              fill={p.color}
              fillOpacity="0.88"
              transform={`rotate(${p.rot} 30 30)`}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (app.packageName.includes('Preferences')) {
    return (
      <div
        className={baseClass}
        style={{ background: 'linear-gradient(180deg, #E5E7EB 0%, #8E959F 100%)' }}
      >
        <svg viewBox="0 0 60 60" className="w-11 h-11" aria-hidden="true">
          <circle cx="30" cy="30" r="21" fill="#3A3D42" />
          <circle cx="30" cy="30" r="16" fill="none" stroke="#D1D5DB" strokeWidth="4" strokeDasharray="3.5 3.1" />
          <circle cx="30" cy="30" r="10.5" fill="none" stroke="#9CA3AF" strokeWidth="2.5" />
          <circle cx="30" cy="30" r="4.5" fill="#D1D5DB" />
          <line x1="30" y1="15" x2="30" y2="45" stroke="#6B7280" strokeWidth="2" />
          <line x1="15" y1="30" x2="45" y2="30" stroke="#6B7280" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (app.packageName.includes('calculator')) {
    return (
      <div className={`${baseClass} bg-[#1C1C1E]`}>
        <div className="w-full h-full p-2 flex flex-col justify-between">
          <div className="h-3 rounded bg-[#2C2C2E] flex items-center justify-end px-1 text-[8px] font-mono text-white/90">
            1,240
          </div>
          <div className="grid grid-cols-3 gap-1">
            <span className="h-2.5 rounded-full bg-[#505054]" />
            <span className="h-2.5 rounded-full bg-[#505054]" />
            <span className="h-2.5 rounded-full bg-[#FF9F0A]" />
            <span className="h-2.5 rounded-full bg-[#3A3A3C]" />
            <span className="h-2.5 rounded-full bg-[#3A3A3C]" />
            <span className="h-2.5 rounded-full bg-[#FF9F0A]" />
            <span className="h-2.5 rounded-full bg-[#3A3A3C] col-span-2" />
            <span className="h-2.5 rounded-full bg-[#FF9F0A]" />
          </div>
        </div>
      </div>
    );
  }

  if (app.packageName.includes('notes')) {
    return (
      <div className={`${baseClass} bg-white flex-col`}>
        <div className="w-full h-3.5 bg-gradient-to-b from-[#FFD426] to-[#FFB800]" />
        <div className="flex-1 w-full px-2 py-1.5 space-y-1.5">
          <div className="h-[1px] bg-slate-200 w-full" />
          <div className="h-[1px] bg-slate-200 w-full" />
          <div className="h-[1px] bg-slate-200 w-3/4" />
        </div>
      </div>
    );
  }

  if (app.isPwa) {
    return (
      <div
        className={baseClass}
        style={{ background: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)' }}
      >
        <span className="text-white font-bold text-lg tracking-tight">{app.name.charAt(0).toUpperCase()}</span>
      </div>
    );
  }

  return (
    <div
      className={baseClass}
      style={{ background: 'linear-gradient(180deg, #21A8FF 0%, #0A66FF 100%)' }}
    >
      <span className="text-white font-bold text-lg">{app.name.charAt(0).toUpperCase()}</span>
    </div>
  );
};

export const AndroidAppIcon: React.FC<{
  app: InstalledApp;
  isSamsung: boolean;
  isDark: boolean;
  sizeClass?: string;
}> = ({ app, isSamsung, isDark, sizeClass = 'w-[54px] h-[54px]' }) => {
  const radiusClass = isSamsung ? 'rounded-[19px]' : 'rounded-full';
  const baseClass = `${sizeClass} ${radiusClass} shadow-[0_6px_14px_rgba(0,0,0,0.28)] relative overflow-hidden flex items-center justify-center select-none`;

  if (app.icon) {
    return (
      <div className={baseClass}>
        <img src={app.icon} alt={app.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
      </div>
    );
  }

  if (app.packageName.includes('chrome')) {
    return (
      <div className={`${baseClass} bg-white`}>
        <svg viewBox="0 0 64 64" className="w-10 h-10" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#EA4335" />
          <path d="M32 18 H56 A26 26 0 0 1 32 58 L20 38 Z" fill="#FBBC05" />
          <path d="M8 20 A26 26 0 0 0 32 58 L44 38 L20 38 Z" fill="#34A853" />
          <circle cx="32" cy="32" r="12.5" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="9.5" fill="#1A73E8" />
        </svg>
      </div>
    );
  }

  if (app.packageName.includes('settings')) {
    if (isSamsung) {
      return (
        <div
          className={baseClass}
          style={{ background: 'linear-gradient(180deg, #4B8BFF 0%, #2563EB 100%)' }}
        >
          <svg viewBox="0 0 48 48" className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
            <circle cx="24" cy="24" r="7" />
            <circle cx="24" cy="24" r="13.5" strokeDasharray="4.2 3.8" strokeWidth="4.2" />
          </svg>
        </div>
      );
    }
    return (
      <div
        className={`${baseClass} ${isDark ? 'bg-[#2B3344] text-[#D3E3FD]' : 'bg-[#D3E3FD] text-[#041E49]'}`}
      >
        <svg viewBox="0 0 48 48" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
          <circle cx="24" cy="24" r="6.5" />
          <circle cx="24" cy="24" r="13" strokeDasharray="4 3.6" strokeWidth="4" />
        </svg>
      </div>
    );
  }

  if (app.packageName.includes('calculator')) {
    return (
      <div
        className={baseClass}
        style={{
          background: isSamsung
            ? 'linear-gradient(180deg, #00C98D 0%, #009E6E 100%)'
            : isDark
            ? '#1E293B'
            : '#E0F2FE',
        }}
      >
        <div className="grid grid-cols-2 gap-1.5 w-7 h-7 items-center justify-items-center font-bold text-xs">
          <span className={isSamsung ? 'text-white' : isDark ? 'text-sky-300' : 'text-sky-700'}>+</span>
          <span className={isSamsung ? 'text-white' : isDark ? 'text-sky-300' : 'text-sky-700'}>−</span>
          <span className={isSamsung ? 'text-white' : isDark ? 'text-sky-300' : 'text-sky-700'}>×</span>
          <span className="w-3.5 h-3.5 rounded-full bg-white text-emerald-700 flex items-center justify-center text-[10px]">=</span>
        </div>
      </div>
    );
  }

  if (app.packageName.includes('keep')) {
    return (
      <div className={`${baseClass} bg-[#FBBC04]`}>
        <svg viewBox="0 0 36 36" className="w-7 h-7 text-white" fill="currentColor" aria-hidden="true">
          <path d="M18 6a8 8 0 00-5.2 14.1c.7.6 1.2 1.5 1.2 2.4V24h8v-1.5c0-.9.5-1.8 1.2-2.4A8 8 0 0018 6zm-3 21h6v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      </div>
    );
  }

  if (app.packageName.includes('youtube')) {
    return (
      <div className={`${baseClass} bg-white`}>
        <div className="w-9 h-6 rounded-[7px] bg-[#FF0033] flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-white ml-0.5" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div
      className={baseClass}
      style={{
        background: isSamsung
          ? 'linear-gradient(135deg, #6366F1 0%, #3B82F6 100%)'
          : isDark
          ? '#312E81'
          : '#E0E7FF',
      }}
    >
      <span className={`font-bold text-lg ${isSamsung || isDark ? 'text-white' : 'text-indigo-900'}`}>
        {app.name.charAt(0).toUpperCase()}
      </span>
    </div>
  );
};
