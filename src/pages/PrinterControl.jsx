import React, { useState, useEffect } from 'react';

export default function PrinterControl() {
  const [override, setOverride] = useState(false);
  const [printers, setPrinters] = useState([
    { id: '01', status: 'Printing', progress: 68, eta: '04:12', job: 'J-882' },
    { id: '02', status: 'Printing', progress: 32, eta: '18:45', job: 'J-883' },
    { id: '03', status: 'Heating', progress: 5, eta: 'Prep', job: 'J-884' }
  ]);

  // Simulate progress
  useEffect(() => {
    const interval = setInterval(() => {
      setPrinters(prev => prev.map(p => {
        if (p.status === 'Printing' && p.progress < 100) {
          return { ...p, progress: p.progress + 1 };
        }
        return p;
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <header className="bg-white border border-purple-200 p-5 rounded-xl flex justify-between items-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            S5 — Printer Control <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full ml-2">Control Screen</span>
          </h1>
          <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="text-sm font-medium text-slate-600">Manual Override</span>
            <button onClick={() => setOverride(!override)} className={`w-10 h-5 rounded-full transition-colors relative ${override ? 'bg-purple-500' : 'bg-slate-300'}`}>
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${override ? 'translate-x-5' : 'translate-x-0'}`}></span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Printer Cards */}
          <div className="lg:col-span-2 space-y-4">
            {printers.map(p => (
              <div key={p.id} className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-700 text-lg">Printer #{p.id}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${p.status === 'Printing' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'}`}>
                    {p.status}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Job: <strong className="text-slate-700">{p.job}</strong></span>
                  <span>ETA: <strong className="text-slate-700 font-mono">{p.eta}</strong></span>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1 text-slate-500">
                    <span>Progress</span>
                    <span>{p.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${p.progress}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {/* Camera Feed */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Print Monitoring
              </h3>
              <div className="aspect-video bg-slate-900 rounded-lg relative overflow-hidden border border-slate-800 flex items-center justify-center">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:10px_10px]"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-purple-500/50 animate-[scan_3s_linear_infinite]"></div>
                <span className="text-slate-500 text-xs font-mono">CAM_FEED_ACTIVE</span>
              </div>
            </div>

            {/* Job Queue & Pipeline */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs text-slate-400 uppercase">Queue</h4>
                <p className="text-2xl font-bold text-slate-700">12</p>
                <p className="text-xs text-slate-500 mt-1">4 Assigned, 8 Pending</p>
              </div>
              <div>
                <h4 className="text-xs text-slate-400 uppercase">Pipeline</h4>
                <p className="text-sm font-medium text-purple-700 mt-1">N8N <span className="text-slate-400">→</span> FlashPrint</p>
                <p className="text-xs text-emerald-600 font-medium mt-1">Sync: Active</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}