import React, { useState, useEffect } from 'react';

export default function FaultMonitor() {
  const [audioAlert, setAudioAlert] = useState(true);
  const [faults, setFaults] = useState([
    { id: 'F-102', time: 'Just now', issue: 'Extruder temp drop (Pr. #01)', severity: 'Critical', status: 'Recalculating Logic' },
    { id: 'F-101', time: '14 min ago', issue: 'Camera feed sync lost', severity: 'Warning', status: 'Resolved' },
    { id: 'F-100', time: '1 hr ago', issue: 'Job queue timeout', severity: 'Info', status: 'Resolved' }
  ]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <header className="bg-white border border-rose-200 p-5 rounded-xl flex justify-between items-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            S6 — Fault Monitor <span className="bg-rose-100 text-rose-700 text-xs px-2 py-0.5 rounded-full ml-2">Active Alert</span>
          </h1>
          <button className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-medium px-4 py-2 rounded-lg border border-rose-200 transition-colors">
            Trigger Standby Mode
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Active Fault List */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider">Fault Log</h3>
            </div>
            <div className="p-4 flex-1 space-y-3">
              {faults.map(f => (
                <div key={f.id} className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 transition-all ${
                  f.severity === 'Critical' ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        f.severity === 'Critical' ? 'bg-rose-200 text-rose-800' : 
                        f.severity === 'Warning' ? 'bg-amber-200 text-amber-800' : 'bg-blue-200 text-blue-800'
                      }`}>{f.severity}</span>
                      <span className="text-xs text-slate-400 font-mono">{f.id} • {f.time}</span>
                    </div>
                    <p className={`font-medium ${f.severity === 'Critical' ? 'text-rose-900' : 'text-slate-700'}`}>{f.issue}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Status</p>
                    <p className={`text-sm font-bold ${f.status === 'Resolved' ? 'text-emerald-600' : 'text-amber-600 animate-pulse'}`}>{f.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {/* Continuous Monitoring Radar */}
            <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm flex flex-col items-center justify-center min-h-[220px]">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-6 w-full text-left">System Watch</h3>
              <div className="relative w-32 h-32 rounded-full border-4 border-slate-100 flex items-center justify-center overflow-hidden">
                <div className="absolute w-full h-full rounded-full border border-purple-200/50 scale-75 animate-ping"></div>
                <div className="w-full h-1/2 bg-gradient-to-t from-purple-500/20 to-transparent absolute top-0 origin-bottom animate-spin" style={{ animationDuration: '3s' }}></div>
                <div className="w-3 h-3 bg-purple-600 rounded-full z-10 shadow-[0_0_10px_#9333ea]"></div>
              </div>
              <p className="text-xs text-slate-400 mt-6 font-mono">Continuous Loop Active</p>
            </div>

            {/* Settings & Toggles */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Feedback Toggles</h3>
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium text-slate-600">Audio Alert Siren</span>
                <button onClick={() => setAudioAlert(!audioAlert)} className={`w-10 h-5 rounded-full transition-colors relative ${audioAlert ? 'bg-purple-500' : 'bg-slate-300'}`}>
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${audioAlert ? 'translate-x-5' : 'translate-x-0'}`}></span>
                </button>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Voice TTS Feedback</span>
                <button className="w-10 h-5 rounded-full transition-colors relative bg-purple-500">
                  <span className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform translate-x-5"></span>
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}