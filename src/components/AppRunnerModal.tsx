import React, { useState, useEffect } from 'react';
import { useEmulator } from '../context/EmulatorContext';
import { X, FileText, Send, Shield, Cpu, AlertTriangle, CheckCircle2, Layers, Image as ImageIcon } from 'lucide-react';

export const AppRunnerModal: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { runningApp, setRunningApp, setDeviceScreen, addLog, runtimeStatus, settings, setActiveTab } = useEmulator();

  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);

  const [notes, setNotes] = useState<string[]>([
    'Test responsive mobile websites via Safari / Chrome.',
    'Inspect decoded AndroidManifest.xml permissions on uploaded APKs.'
  ]);
  const [newNote, setNewNote] = useState('');

  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System', text: 'Sandbox messaging ready. Type a message to test input & keyboard flow.', time: '10:00 AM' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const [runtimeLaunchError, setRuntimeLaunchError] = useState<string | null>(null);
  const [runtimeLaunched, setRuntimeLaunched] = useState(false);

  const isUploadedApk = Boolean(
    runningApp &&
    !runningApp.isSystem &&
    !runningApp.isPwa &&
    runningApp.platform === 'android'
  );

  useEffect(() => {
    setRuntimeLaunchError(null);
    setRuntimeLaunched(false);
    if (!runningApp || !isUploadedApk) return;

    fetch('/api/runtime/launch-apk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ storedId: runningApp.storedId, packageName: runningApp.packageName }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setRuntimeLaunchError(data.error || 'Android runtime unavailable.');
          addLog('warn', `Cannot execute ${runningApp.packageName}: ${data.error}`, 'runtime');
        } else {
          setRuntimeLaunched(true);
          addLog('success', `Dispatched ${runningApp.packageName} to connected Android VM`, 'runtime');
        }
      })
      .catch(() => {
        setRuntimeLaunchError('Unable to reach backend runtime check.');
      });
  }, [runningApp?.id, isUploadedApk]);

  if (!runningApp) return null;

  const handleClose = () => {
    setRunningApp(null);
    setDeviceScreen('home');
    if (onClose) onClose();
  };

  const handleCalcBtn = (val: string) => {
    if (!isNaN(Number(val)) || val === '.') {
      setCalcDisplay(prev => prev === '0' ? val : prev + val);
    } else if (val === 'C') {
      setCalcDisplay('0');
      setCalcPrev(null);
      setCalcOp(null);
    } else if (val === '±') {
      setCalcDisplay(prev => prev.startsWith('-') ? prev.slice(1) : `-${prev}`);
    } else if (val === '%') {
      setCalcDisplay(prev => String(Number(prev) / 100));
    } else {
      setCalcPrev(Number(calcDisplay));
      setCalcOp(val);
      setCalcDisplay('0');
    }
  };

  const handleCalcEquals = () => {
    if (calcPrev !== null && calcOp) {
      const current = Number(calcDisplay);
      let res = 0;
      if (calcOp === '+') res = calcPrev + current;
      if (calcOp === '-') res = calcPrev - current;
      if (calcOp === '×') res = calcPrev * current;
      if (calcOp === '÷') res = current === 0 ? 0 : calcPrev / current;
      setCalcDisplay(String(Number(res.toFixed(6))));
      setCalcPrev(null);
      setCalcOp(null);
    }
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    setNotes(prev => [newNote, ...prev]);
    setNewNote('');
    addLog('info', `Created note in ${runningApp.name}`, 'emulator');
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const text = chatInput;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { sender: 'You', text, time }]);
    setChatInput('');
    setTimeout(() => {
      setMessages(prev => [...prev, { sender: runningApp.name, text: `Delivered: "${text}"`, time }]);
    }, 400);
  };

  const isDark = settings.darkMode;

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* App Header */}
      <div className={`border-b px-4 py-2.5 flex items-center justify-between shadow-sm ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white shrink-0 overflow-hidden">
            {runningApp.icon ? (
              <img src={runningApp.icon} alt={runningApp.name} className="w-full h-full object-cover" />
            ) : (
              runningApp.name.charAt(0)
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-xs truncate">{runningApp.name}</h3>
            <p className="text-[10px] text-slate-400 truncate">{runningApp.packageName} • v{runningApp.version}</p>
          </div>
        </div>

        <button
          onClick={handleClose}
          className={`p-1.5 rounded-full transition-colors ${isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
          title="Close App"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* App Content Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col">

        {/* Calculator */}
        {runningApp.packageName.includes('calculator') && (
          <div className={`max-w-xs mx-auto w-full my-auto border rounded-3xl p-3.5 shadow-xl space-y-3 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className={`border rounded-2xl p-3.5 text-right text-2xl font-mono tracking-wider overflow-x-auto ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100 border-slate-200 text-slate-900'}`}>
              {calcDisplay}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='].map((btn) => (
                <button
                  key={btn}
                  onClick={() => (btn === '=' ? handleCalcEquals() : handleCalcBtn(btn))}
                  className={`p-3 rounded-xl font-bold text-sm transition-all ${
                    btn === '0' ? 'col-span-2 ' : ''
                  }${
                    ['÷', '×', '-', '+', '='].includes(btn)
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : btn === 'C'
                      ? 'bg-rose-500/20 text-rose-400'
                      : isDark ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                  }`}
                >
                  {btn}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {(runningApp.packageName.includes('keep') || runningApp.packageName.includes('notes')) && (
          <div className="space-y-3">
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Write a note..."
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                className={`flex-1 border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
              />
              <button onClick={handleAddNote} className="bg-indigo-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold">
                Add
              </button>
            </div>
            <div className="space-y-2">
              {notes.map((note, idx) => (
                <div key={idx} className={`border rounded-xl p-3 text-xs flex items-start space-x-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <FileText className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                  <span>{note}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {runningApp.packageName.includes('MobileSMS') && (
          <div className="flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-2.5 flex-1 overflow-y-auto">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.sender === 'You' ? 'items-end' : 'items-start'}`}>
                  <span className="text-[9px] text-slate-500 mb-0.5">{m.sender} • {m.time}</span>
                  <div className={`px-3 py-2 rounded-2xl text-xs max-w-[85%] ${m.sender === 'You' ? 'bg-indigo-600 text-white rounded-br-none' : isDark ? 'bg-slate-800 text-slate-200 rounded-bl-none' : 'bg-slate-200 text-slate-900 rounded-bl-none'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex space-x-2 pt-2 border-t border-slate-800/40">
              <input
                type="text"
                placeholder="Text Message"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                className={`flex-1 border rounded-xl px-3 py-2 text-xs focus:outline-none ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
              />
              <button onClick={handleSendMessage} className="bg-emerald-600 text-white p-2.5 rounded-xl">
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Photos */}
        {runningApp.packageName.includes('slideshow') && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-xs font-bold">
              <ImageIcon className="w-4 h-4 text-amber-400" />
              <span>Library (Simulated Camera Roll)</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                'from-indigo-500 to-purple-600',
                'from-emerald-500 to-teal-600',
                'from-amber-500 to-orange-600',
                'from-sky-500 to-blue-600',
                'from-rose-500 to-pink-600',
                'from-violet-500 to-fuchsia-600'
              ].map((grad, idx) => (
                <div key={idx} className={`aspect-square rounded-xl bg-gradient-to-br ${grad} flex items-end p-2 text-[9px] font-mono text-white/80`}>
                  IMG_0{idx + 1}.HEIC
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Uploaded Android APK: Honest Runtime Check + Binary Manifest Inspector */}
        {isUploadedApk && (
          <div className="space-y-3 text-xs">
            {runtimeStatus.connected && runtimeLaunched ? (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 space-y-1.5">
                <div className="flex items-center space-x-2 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Dispatched to Remote Android VM</span>
                </div>
                <p className="text-[11px] opacity-90">
                  Launch signal sent to {runtimeStatus.endpoint} for {runningApp.packageName}.
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-2">
                <div className="flex items-center space-x-2 font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Android VM Not Connected</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-200/90">
                  {runtimeLaunchError || 'Native APK execution requires an external Android VM/ADB WebSocket bridge. Displaying verified package manifest details instead of faking execution.'}
                </p>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-semibold"
                >
                  Configure Android Runtime Bridge
                </button>
              </div>
            )}

            <div className={`rounded-2xl border p-3.5 space-y-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center space-x-1.5 font-bold text-indigo-400">
                <Cpu className="w-3.5 h-3.5" />
                <span>Decoded Package Metadata</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Version Code</span>
                  <span className="font-mono">{runningApp.versionCode ?? 1}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Manifest Mode</span>
                  <span className="font-mono">{runningApp.parsedBinaryManifest ? 'Binary AXML' : 'XML / Archive'}</span>
                </div>
                {runningApp.minSdkVersion && (
                  <div>
                    <span className="text-slate-500 block">Min SDK</span>
                    <span className="font-mono">API {runningApp.minSdkVersion}</span>
                  </div>
                )}
                {runningApp.targetSdkVersion && (
                  <div>
                    <span className="text-slate-500 block">Target SDK</span>
                    <span className="font-mono">API {runningApp.targetSdkVersion}</span>
                  </div>
                )}
              </div>

              {runningApp.sha256 && (
                <div className="pt-1">
                  <span className="text-slate-500 text-[10px] block">SHA-256 Digest</span>
                  <span className="font-mono text-[10px] break-all text-slate-400">{runningApp.sha256}</span>
                </div>
              )}

              {runningApp.isSplitApk && runningApp.splits && (
                <div className="pt-1">
                  <span className="text-slate-500 text-[10px] flex items-center space-x-1">
                    <Layers className="w-3 h-3" />
                    <span>Split APKs ({runningApp.splits.length})</span>
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {runningApp.splits.slice(0, 6).map((s, idx) => (
                      <span key={idx} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-1">
                <span className="text-slate-500 text-[10px] flex items-center space-x-1">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>Declared Permissions ({runningApp.permissions.length})</span>
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {runningApp.permissions.length > 0 ? runningApp.permissions.map((p, idx) => (
                    <span key={idx} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      {p.replace('android.permission.', '')}
                    </span>
                  )) : (
                    <span className="text-[10px] text-slate-500">No permissions declared</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
