import React, { useState } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { Upload, Cpu, CheckCircle2, AlertCircle, Trash2, Play, Package, Shield } from 'lucide-react';

export const ApkManager: React.FC = () => {
  const { installedApps, installApp, uninstallApp, setRunningApp, addLog } = useEmulator();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!file.name.endsWith('.apk') && !file.name.endsWith('.zip')) {
      setErrorMsg('Please upload a valid .apk file package.');
      return;
    }
    setErrorMsg(null);
    setIsUploading(true);
    setUploadProgress(20);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        setUploadProgress(50);
        const base64Data = (reader.result as string).split(',')[1];
        
        const response = await fetch('/api/parse-apk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileData: base64Data, fileName: file.name })
        });

        setUploadProgress(85);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to parse APK package.');
        }

        setUploadProgress(100);
        const newApp = {
          id: `apk-${Date.now()}`,
          name: data.appName,
          packageName: data.packageName,
          version: data.versionName,
          size: data.size,
          icon: data.icon,
          platform: 'android' as const,
          installDate: new Date().toISOString().split('T')[0],
          permissions: data.permissions || ['INTERNET'],
          category: 'utilities' as const
        };

        installApp(newApp);
        setSuccessMsg(`Successfully installed ${data.appName}!`);
        setIsUploading(false);
        setTimeout(() => setSuccessMsg(null), 4000);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setIsUploading(false);
      setErrorMsg(err.message || 'APK parsing error.');
      addLog('error', `APK installation failed: ${err.message}`, 'apk');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Android APK Runtime Sandbox</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">APK Installation & Management</h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Upload Android package files (.apk). Our backend parses AndroidManifest.xml, verifies permissions, extracts icons, and deploys applications to the virtual Android device.
          </p>
        </div>

        {/* Drag and Drop Box */}
        <div 
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all w-full md:w-96 flex flex-col items-center justify-center space-y-3 ${
            isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-indigo-500/50 bg-slate-950/50'
          }`}
        >
          <input
            type="file"
            accept=".apk,.zip"
            onChange={e => e.target.files && e.target.files[0] && handleFileUpload(e.target.files[0])}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Drop APK file here or browse</p>
            <p className="text-xs text-slate-400 mt-1">Supports standard Android APK packages</p>
          </div>
        </div>
      </div>

      {/* Upload Progress Banner */}
      {isUploading && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 shadow-lg">
          <div className="flex justify-between text-xs text-slate-300 font-semibold">
            <span>Parsing APK & Deployed to Runtime...</span>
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
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Package className="w-5 h-5 text-indigo-400" />
          <span>Installed Applications ({installedApps.length})</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {installedApps.map((app) => (
            <div key={app.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg flex flex-col justify-between">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-white font-bold shrink-0 shadow">
                  {app.icon ? (
                    <img src={app.icon} alt={app.name} className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    app.name.charAt(0)
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-base truncate">{app.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase">
                      {app.platform}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{app.packageName}</p>
                  <p className="text-[11px] text-slate-500 mt-1">v{app.version} • {app.size}</p>
                </div>
              </div>

              {/* Permissions list */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>Permissions</span>
                </span>
                <div className="flex flex-wrap gap-1">
                  {app.permissions.map((p, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      {p.replace('android.permission.', '')}
                    </span>
                  ))}
                  {app.permissions.length === 0 && (
                    <span className="text-[10px] text-slate-500">None required</span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-3 border-t border-slate-800">
                <button
                  onClick={() => setRunningApp(app)}
                  className="flex-1 flex items-center justify-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-semibold transition-colors shadow-md"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Launch App</span>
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
