import React from 'react';

export default function AnalyticsScreen() {
  const chartData = [
    { label: 'Pr. #01', time: 45, util: 88 },
    { label: 'Pr. #02', time: 62, util: 94 },
    { label: 'Pr. #03', time: 38, util: 65 }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <header className="bg-white border border-purple-200 p-5 rounded-xl flex justify-between items-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            S7 — Analytics <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full ml-2">Data & Metrics</span>
          </h1>
          <button className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium px-4 py-2 rounded-lg border border-slate-200 flex items-center gap-2 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            Export CSV
          </button>
        </header>

        {/* Top Stat Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-center">
            <h3 className="text-xs text-slate-400 uppercase tracking-wider mb-1">Jobs Completed Today</h3>
            <p className="text-4xl font-bold text-slate-700">142</p>
            <p className="text-xs text-emerald-500 mt-2 font-medium">98.5% Success Rate</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-center">
            <h3 className="text-xs text-slate-400 uppercase tracking-wider mb-1">AI Prediction Accuracy</h3>
            <p className="text-4xl font-bold text-purple-600">96.2%</p>
            <p className="text-xs text-slate-500 mt-2 font-medium">Time estimation model</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-center">
            <h3 className="text-xs text-slate-400 uppercase tracking-wider mb-1">Avg Print Time</h3>
            <p className="text-4xl font-bold text-slate-700">48<span className="text-xl text-slate-400 ml-1">min</span></p>
            <p className="text-xs text-emerald-500 mt-2 font-medium">↓ 12% vs yesterday</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Average Completion Time Chart */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h3 className="text-sm font-bold text-slate-600 mb-6">Completion Time by Printer (mins)</h3>
            <div className="flex items-end gap-6 h-48 border-b border-l border-slate-200 pb-2 pl-2">
              {chartData.map((data, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full bg-indigo-100 rounded-t-sm relative group-hover:bg-indigo-200 transition-colors" style={{ height: `${data.time}%` }}>
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity">{data.time}</span>
                  </div>
                  <span className="text-xs text-slate-500">{data.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Utilization % Chart */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h3 className="text-sm font-bold text-slate-600 mb-6">Printer Utilization (%)</h3>
            <div className="space-y-6">
              {chartData.map((data, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-600">{data.label}</span>
                    <span className="font-bold text-purple-700">{data.util}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3">
                    <div className="bg-purple-500 h-3 rounded-full" style={{ width: `${data.util}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}