import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { InstalledApp } from '../types';
import {
  Upload,
  Cpu,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Play,
  Package,
  Shield,
  Layers,
  AlertTriangle,
  Globe
} from 'lucide-react';

export const ApkManager: React.FC = () => {
  const {
    installedApps,
    installApp,
    uninstallApp,
    launchApp,
    setActiveTab,
    addLog,
    runtimeStatus,
  } = useEmulator();

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [filterPlatform, setFilterPlatform] = useState<'all' | 'android' | 'ios'>('all');

  const handleFileUpload = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.apk') && !lower.endsWith('.apks') && !lower.endsWith('.xapk')) {
      setErrorMsg('Please upload a valid .apk, .apks, or .xapk Android package.');
      return;
    }
    setErrorMsg(null);
    setIsUploading(true);
    setUploadProgress(20);

    try {
      const reader = new FileReader();
      reader.onerror = () => {
        setIsUploading(false);
        setErrorMsg('Failed to read selected file.');
      };
      reader.onload = async () => {
        try {
          setUploadProgress(50);
          const base64Data = (reader.result as string).split(',')[1];

          const response = await fetch('/api/parse-apk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fileData: base64Data, fileName: file.name })
          });

          setUploadProgress(85);
          const contentType = response.headers.get('content-type') || '';
          if (!contentType.includes('application/json')) {
            throw new Error('APK binary parsing requires the Node.js backend server (server.ts), which is not active on static hosting.');
          }
          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Failed to parse Android package.');
          }

          setUploadProgress(100);
          const newApp: InstalledApp = {
            id: `apk-${Date.now()}`,
            storedId: data.storedId,
            name: data.appName,
            packageName: data.packageName,
            version: data.versionName,
            versionCode: data.versionCode,
            minSdkVersion: data.minSdkVersion,
            targetSdkVersion: data.targetSdkVersion,
            size: data.size,
            sha256: data.sha256,
            icon: data.icon,
            isSplitApk: data.isSplitApk,
            splits: data.splits,
            activities: data.activities,
            parsedBinaryManifest: data.parsedBinaryManifest,
            platform: 'android',
            installDate: new Date().toISOString().split('T')[0],
            permissions: data.permissions || [],
            category: 'utilities'
          };

          installApp(newApp);
          setSuccessMsg(
            data.runtimeConnected
              ? `Parsed & staged ${data.appName} (${data.packageName}) to remote Android runtime.`
              : `Parsed & archived ${data.appName} (${data.packageName}) via binary AXML decoder.`
          );
          setIsUploading(false);
          setTimeout(() => setSuccessMsg(null), 5000);
        } catch (err: any) {
          setIsUploading(false);
          setErrorMsg(err.message || 'APK parsing error.');
          addLog('error', `APK installation failed: ${err.message}`, 'apk');
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setIsUploading(false);
      setErrorMsg(err.message || 'APK upload failed.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleLaunchFromManager = (app: InstalledApp) => {
    setActiveTab(app.platform);
    launchApp(app);
  };

  const filteredApps = installedApps.filter(
    a => filterPlatform === 'all' || a.platform === filterPlatform
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">

      {/* Header + Drag & Drop */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-3 text-center lg:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Android APK & Split Bundle Manager</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">APK Installation & App Library</h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Upload <code className="text-indigo-300">.apk</code>, <code className="text-indigo-300">.apks</code>, or <code className="text-indigo-300">.xapk</code> packages. The backend decodes binary <code className="text-indigo-300">AndroidManifest.xml</code>, extracts icons, permissions, SDK targets, and stores the package for remote Android VM deployment.
          </p>

          <div className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs border ${
            runtimeStatus.connected
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          }`}>
            {runtimeStatus.connected ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>
              {runtimeStatus.connected
                ? `Connected Android VM: ${runtimeStatus.endpoint}`
                : 'No Android VM connected — APKs are decoded & inspected without fake native execution.'}
            </span>
          </div>
        </div>

        {/* Drag and Drop Box */}
        <div
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all w-full lg:w-96 flex flex-col items-center justify-center space-y-3 ${
            isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-indigo-500/50 bg-slate-950/50'
          }`}
        >
          <input
            type="file"
            accept=".apk,.apks,.xapk"
            onChange={e => e.target.files && e.target.files[0] && handleFileUpload(e.target.files[0])}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Drop APK / Split Bundle here</p>
            <p className="text-xs text-slate-400 mt-1">Supports .apk, .apks, and .xapk packages</p>
          </div>
        </div>
      </div>

      {/* Progress / Alerts */}
      {isUploading && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 shadow-lg">
          <div className="flex justify-between text-xs text-slate-300 font-semibold">
            <span>Decoding Binary AndroidManifest.xml & Archiving Package...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center space-x-3 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center space-x-3 text-emerald-300 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Installed Applications Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Package className="w-5 h-5 text-indigo-400" />
            <span>Installed Applications ({filteredApps.length})</span>
          </h2>

          <div className="flex items-center space-x-1.5 text-xs font-semibold">
            {(['all', 'android', 'ios'] as const).map(p => (
              <button
                key={p}
                onClick={() => setFilterPlatform(p)}
                className={`px-3 py-1.5 rounded-xl capitalize transition-colors ${
                  filterPlatform === p ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredApps.map((app) => (
            <div key={app.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-white font-bold shrink-0 shadow overflow-hidden">
                  {app.icon ? (
                    <img src={app.icon} alt={app.name} className="w-full h-full object-cover" />
                  ) : app.isPwa ? (
                    <Globe className="w-6 h-6 text-cyan-400" />
                  ) : (
                    app.name.charAt(0)
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-base truncate">{app.name}</h3>
                    <div className="flex items-center space-x-1 shrink-0">
                      {app.isSplitApk && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 flex items-center space-x-1">
                          <Layers className="w-2.5 h-2.5" />
                          <span>Split</span>
                        </span>
                      )}
                      {app.isPwa && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">PWA</span>
                      )}
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase">
                        {app.platform}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5 font-mono">{app.packageName}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    v{app.version} {app.versionCode ? `(${app.versionCode})` : ''} • {app.size}
                    {app.targetSdkVersion ? ` • API ${app.targetSdkVersion}` : ''}
                  </p>
                </div>
              </div>

              {/* Permissions list */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>Permissions ({app.permissions.length})</span>
                </span>
                <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                  {app.permissions.map((p, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      {p.replace('android.permission.', '')}
                    </span>
                  ))}
                  {app.permissions.length === 0 && (
                    <span className="text-[10px] text-slate-500">None declared</span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-3 border-t border-slate-800">
                <button
                  onClick={() => handleLaunchFromManager(app)}
                  className="flex-1 flex items-center justify-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-semibold transition-colors shadow-md"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{app.isSystem || app.isPwa ? 'Launch App' : runtimeStatus.connected ? 'Run in VM' : 'Inspect in Device'}</span>
                </button>
                {!app.isSystem && (
                  <button
                    onClick={() => uninstallApp(app.id)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                    title="Uninstall App"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
