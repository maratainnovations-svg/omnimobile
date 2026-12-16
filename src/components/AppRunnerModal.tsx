import React, { useState } from 'react';
import { InstalledApp } from '../types';
import { useEmulator } from '../context/EmulatorContext';
import { X, Globe, Calculator as CalcIcon, FileText, Image as ImageIcon, Send, Sparkles } from 'lucide-react';

export const AppRunnerModal: React.FC = () => {
  const { runningApp, setRunningApp, addLog } = useEmulator();

  // State for Calculator app
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);

  // State for Notes app
  const [notes, setNotes] = useState<string[]>(['Welcome to OmniMobile Notes!', 'Remember to test APK upload and responsive viewports.']);
  const [newNote, setNewNote] = useState('');

  // State for Messages app
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System AI', text: 'Hello! Your mobile sandbox is ready for testing.', time: '10:00 AM' }
  ]);
  const [chatInput, setChatInput] = useState('');

  if (!runningApp) return null;

  const handleCalcBtn = (val: string) => {
    if (!isNaN(Number(val)) || val === '.') {
      setCalcDisplay(prev => prev === '0' ? val : prev + val);
    } else if (val === 'C') {
      setCalcDisplay('0');
      setCalcPrev(null);
      setCalcOp(null);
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
      if (calcOp === '÷') res = calcPrev / (current || 1);
      setCalcDisplay(String(res));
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
    const userMsg = { sender: 'You', text: chatInput, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setTimeout(() => {
      setMessages(prev => [...prev, { sender: runningApp.name, text: `Echo from ${runningApp.name}: Received "${userMsg.text}"`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 600);
  };

  return (
    <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col animate-fadeIn overflow-hidden">
      
      {/* App Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between text-white shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
            {runningApp.icon ? (
              <img src={runningApp.icon} alt={runningApp.name} className="w-full h-full object-cover rounded-xl" />
            ) : (
              runningApp.name.charAt(0)
            )}
          </div>
          <div>
            <h3 className="font-bold text-sm">{runningApp.name}</h3>
            <p className="text-[10px] text-slate-400">{runningApp.packageName} • v{runningApp.version}</p>
          </div>
        </div>

        <button
          onClick={() => setRunningApp(null)}
          className="p-2 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          title="Close App"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* App Content Body */}
      <div className="flex-1 overflow-y-auto bg-slate-950 p-4 text-slate-100 flex flex-col">
        
        {/* Calculator App */}
        {runningApp.packageName.includes('calculator') && (
          <div className="max-w-xs mx-auto w-full my-auto bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl space-y-4">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-right text-3xl font-mono text-white tracking-wider overflow-x-auto">
              {calcDisplay}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='].map((btn) => (
                <button
                  key={btn}
                  onClick={() => {
                    if (btn === '=') handleCalcEquals();
                    else handleCalcBtn(btn);
                  }}
                  className={`p-4 rounded-xl font-bold text-lg transition-all ${
                    ['÷', '×', '-', '+', '='].includes(btn) 
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950' 
                      : btn === 'C' ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30' : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                >
                  {btn}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Notes App */}
        {runningApp.packageName.includes('keep') || runningApp.packageName.includes('notes') ? (
          <div className="max-w-md mx-auto w-full space-y-4 py-2">
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Write a quick note..."
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleAddNote}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                Add
              </button>
            </div>
            <div className="space-y-2">
              {notes.map((note, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 shadow-sm flex items-start space-x-3">
                  <FileText className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                  <span className="flex-1">{note}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Messages / Chat App */}
        {runningApp.packageName.includes('sms') || runningApp.packageName.includes('youtube') || runningApp.packageName.includes('chrome') ? (
          <div className="max-w-md mx-auto w-full flex-1 flex flex-col justify-between py-2 space-y-4">
            <div className="space-y-3 flex-1 overflow-y-auto pr-2">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.sender === 'You' ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-slate-500 mb-1">{m.sender} • {m.time}</span>
                  <div className={`p-3 rounded-2xl text-sm max-w-[80%] ${m.sender === 'You' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex space-x-2 pt-2 border-t border-slate-800">
              <input
                type="text"
                placeholder={`Message ${runningApp.name}...`}
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleSendMessage}
                className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* Generic App Fallback */}
        {!['calculator', 'keep', 'notes', 'sms', 'youtube', 'chrome'].some(k => runningApp.packageName.includes(k)) && (
          <div className="max-w-md mx-auto w-full my-auto text-center space-y-4 p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 mx-auto flex items-center justify-center text-2xl font-bold">
              {runningApp.name.charAt(0)}
            </div>
            <h2 className="text-xl font-bold text-white">{runningApp.name}</h2>
            <p className="text-xs text-slate-400">
              Application sandbox environment active. Package <code className="text-indigo-400">{runningApp.packageName}</code> is running in isolated VM runtime.
            </p>
            <div className="pt-4 flex justify-center space-x-3">
              <button
                onClick={() => setRunningApp(null)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                Return to Home
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
