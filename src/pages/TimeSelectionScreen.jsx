import React, { useState, useEffect } from 'react';

export default function TimeSelectionScreen() {
  // --- DYNAMIC STATES ---
  const [pipelineStep, setPipelineStep] = useState(0); 
  const [faultDetected, setFaultDetected] = useState(false);
  const [explodeLevel, setExplodeLevel] = useState(25); 
  const [rotation, setRotation] = useState(0);
  
  const [printers, setPrinters] = useState([
    { id: '01', time: 14, status: 'Idle', progress: 0 },
    { id: '02', time: 31, status: 'Printing', progress: 45 },
    { id: '03', time: 'Queued', status: 'Queued', progress: 0 }
  ]);

  const [selection, setSelection] = useState({
    printer: '#01',
    reason: 'Minimum time (14 min)',
    status: 'Assigned automatically'
  });

  // --- SIMULATION EFFECTS ---
  useEffect(() => {
    // Pipeline workflow simulation
    const pipelineInterval = setInterval(() => {
      setPipelineStep((prev) => {
        if (prev >= 3) {
          setTimeout(() => setPipelineStep(0), 2000);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);

    // Simulate auto-rotation for the holographic 3D view
    const rotationInterval = setInterval(() => {
      setRotation((prev) => (prev + 1) % 360);
    }, 50);

    return () => {
      clearInterval(pipelineInterval);
      clearInterval(rotationInterval);
    };
  }, []);

  // --- MANUAL FAULT TRIGGER ---
  const handleFaultToggle = () => {
    if (!faultDetected) {
      setFaultDetected(true);
      setSelection({
        printer: '#03',
        reason: 'Fault on #01, #03 next avail.',
        status: 'Re-assigned dynamically'
      });
      setPrinters(prev => [
        { ...prev[0], status: 'Fault', progress: 0 },
        prev[1],
        { ...prev[2], time: 18, status: 'Idle' } 
      ]);
    } else {
      setFaultDetected(false);
      setSelection({ printer: '#01', reason: 'Minimum time (14 min)', status: 'Assigned automatically' });
      setPrinters([
        { id: '01', time: 14, status: 'Idle', progress: 0 },
        { id: '02', time: 31, status: 'Printing', progress: 45 },
        { id: '03', time: 'Queued', status: 'Queued', progress: 0 }
      ]);
    }
  };

  const pipelineStages = [
    { name: 'Input panel', sub: 'Validate command' },
    { name: 'Comparison engine', sub: 'Estimate & compare' },
    { name: 'Auto-assign output', sub: 'Send G-code → FlashPrint' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 font-sans">
      
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* HEADER */}
        <header className="bg-white border border-amber-200 p-5 rounded-xl text-center shadow-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-50 via-transparent to-amber-50 opacity-50"></div>
          <h1 className="text-xl font-bold text-slate-800 tracking-wide relative z-10 flex items-center justify-center gap-2">
            <span className="text-amber-500">★</span> 
            S4 — Time-Based Printer Selection 
            <span className="text-amber-600 ml-2 text-sm font-medium px-2 py-0.5 bg-amber-100 rounded-full">Key Innovation</span>
          </h1>
        </header>

        {/* 3-STEP FLOW */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          {pipelineStages.map((stage, idx) => (
            <React.Fragment key={idx}>
              <div className={`flex flex-col items-center justify-center p-4 rounded-lg border w-full md:w-64 transition-all duration-500 ${
                pipelineStep >= idx 
                  ? 'bg-amber-50 border-amber-300 shadow-[0_4px_10px_rgba(245,158,11,0.1)]' 
                  : 'bg-slate-50 border-slate-200'
              }`}>
                <h3 className={`text-sm font-semibold mb-1 text-center ${pipelineStep >= idx ? 'text-amber-700' : 'text-slate-600'}`}>
                  {stage.name}
                </h3>
                <p className="text-xs text-center text-slate-500">{stage.sub}</p>
              </div>
              {idx < 2 && (
                <div className={`text-2xl font-light transition-colors ${pipelineStep > idx ? 'text-amber-400' : 'text-slate-300'}`}>
                  →
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* MAIN DATA GRID (4 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* 1. Printer Time Cards */}
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">Printer Time Cards</h3>
            {printers.map(p => (
              <div key={p.id} className={`p-3 rounded-lg border ${p.status === 'Fault' ? 'border-rose-200 bg-rose-50' : 'border-slate-100 bg-slate-50'}`}>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span className="text-slate-700">Printer #{p.id}</span>
                  <span className={p.status === 'Fault' ? 'text-rose-600' : 'text-amber-600'}>
                    {p.time}{typeof p.time === 'number' ? ' min' : ''}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full transition-all duration-500 ${p.status === 'Fault' ? 'bg-rose-500' : 'bg-amber-500'}`} style={{ width: `${p.progress}%` }}></div>
                </div>
              </div>
            ))}
          </div>

          {/* 2. Selection Result */}
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col relative overflow-hidden">
            {faultDetected && <div className="absolute inset-0 bg-rose-50 animate-pulse"></div>}
            <div className="relative z-10 flex-1 flex flex-col justify-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2 mb-4">Selection Result</h3>
              <div className="flex items-center gap-2 mb-3 bg-amber-50 p-2 rounded border border-amber-100 inline-block self-start">
                <span className="text-amber-500">★</span>
                <span className="text-lg font-bold text-amber-900">{selection.printer} Selected</span>
              </div>
              <ul className="text-sm space-y-2 text-slate-600">
                <li className="flex gap-2"><span>•</span> Reason: <span className="font-medium text-slate-800">{selection.reason}</span></li>
                <li className="flex gap-2"><span>•</span> {selection.status}</li>
              </ul>
            </div>
          </div>

          {/* 3. Workflow Pipeline */}
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2 mb-4">Workflow Pipeline</h3>
            <div className="flex flex-col gap-4 relative flex-1 justify-center">
              <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-slate-100"></div>
              {['Command Validate', 'Select & Compare', 'Generate G-code', 'N8N → FlashPrint'].map((step, idx) => (
                <div key={idx} className="flex items-center gap-3 z-10 bg-white">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium border-2 transition-colors ${
                    pipelineStep >= idx ? 'bg-amber-100 text-amber-700 border-amber-400' : 'bg-white border-slate-200 text-slate-400'
                  }`}>
                    {pipelineStep > idx ? '✓' : idx + 1}
                  </div>
                  <span className={`text-sm font-medium ${pipelineStep >= idx ? 'text-slate-800' : 'text-slate-400'}`}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Recalculate on Fault */}
          <div className={`p-5 rounded-xl border shadow-sm transition-colors duration-500 flex flex-col ${
            faultDetected ? 'bg-rose-50 border-rose-300' : 'bg-white border-slate-200'
          }`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider border-b pb-2 mb-4 ${faultDetected ? 'text-rose-700 border-rose-200' : 'text-slate-500 border-slate-100'}`}>
              Recalculate Logic
            </h3>
            <div className="space-y-3 text-sm flex-1 flex flex-col justify-center">
              <div className={`flex items-center gap-2 font-medium ${faultDetected ? 'text-rose-700' : 'text-slate-500'}`}>
                <div className={`w-2.5 h-2.5 rounded-full ${faultDetected ? 'bg-rose-500 animate-ping' : 'bg-slate-300'}`}></div>
                Fault Detection Sensor
              </div>
              <p className={faultDetected ? 'text-slate-800' : 'text-slate-400'}>• Re-running selection logic...</p>
              <p className={faultDetected ? 'text-amber-600 font-medium' : 'text-slate-400'}>• New printer assignment pushed</p>
              
              <button 
                onClick={handleFaultToggle}
                className={`mt-auto w-full py-2 rounded-lg text-sm font-medium border transition-colors ${
                  faultDetected ? 'bg-rose-600 text-white border-rose-700 hover:bg-rose-700' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                }`}
              >
                {faultDetected ? 'Clear Fault Alert' : 'Trigger Manual Fault'}
              </button>
            </div>
          </div>

        </div>

        {/* HOLOGRAPHIC 3D EXPLODED VIEW (Adapted for Light Theme) */}
        <div className="bg-white border border-blue-200 rounded-xl p-8 shadow-sm relative overflow-hidden flex flex-col md:flex-row gap-8">
          {/* Light Theme "Blueprint" Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
          
          {/* Light Scanline */}
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-400/30 blur-sm animate-[scan_4s_ease-in-out_infinite]"></div>

          {/* Left: Info Panel */}
          <div className="w-full md:w-1/3 relative z-10 flex flex-col justify-between bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="text-blue-500">★</span> 3D Exploded Blueprint
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 font-mono">
                <li>&gt; Mechanical assembly view</li>
                <li>&gt; 8 exploded components</li>
                <li>&gt; Live orbit degree: <span className="text-blue-600 font-bold">{rotation}°</span></li>
                <li>&gt; Continuous auto-rotation</li>
              </ul>
            </div>
            
            <div className="mt-8">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 block flex justify-between">
                <span>Explode Distance</span>
                <span className="text-blue-600">{explodeLevel}%</span>
              </label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={explodeLevel} 
                onChange={(e) => setExplodeLevel(Number(e.target.value))}
                className="w-full accent-blue-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between mt-3">
                <button onClick={() => setExplodeLevel(0)} className="text-xs font-medium px-3 py-1.5 bg-slate-100 border border-slate-200 text-slate-600 rounded-md hover:bg-slate-200 transition-colors">Assemble</button>
                <button onClick={() => setExplodeLevel(100)} className="text-xs font-medium px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-600 rounded-md hover:bg-blue-100 transition-colors">Max Explode</button>
              </div>
            </div>
          </div>

          {/* Right: Simulated 3D View (Crisp Light Lines) */}
          <div className="w-full md:w-2/3 h-72 relative z-10 flex items-center justify-center" style={{ perspective: '800px' }}>
            
            <div 
              className="relative w-40 h-40 transform-style-preserve-3d transition-transform duration-75"
              style={{ transform: `rotateX(60deg) rotateZ(${rotation}deg)` }}
            >
              {/* Outer Shell */}
              <div 
                className="absolute inset-0 border-2 border-blue-400 rounded-full transition-all duration-300 flex items-center justify-center bg-blue-50/30 backdrop-blur-[1px]"
                style={{ transform: `translateZ(${explodeLevel * 1.5}px)` }}
              ></div>
              
              {/* Gear Ring */}
              <div 
                className="absolute inset-3 border-4 border-dashed border-blue-300 rounded-full transition-all duration-300"
                style={{ transform: `translateZ(${explodeLevel * 0.8}px)` }}
              ></div>

              {/* Motor Core */}
              <div 
                className="absolute inset-8 bg-blue-100 border-2 border-blue-500 rounded-full transition-all duration-300"
                style={{ transform: `translateZ(0px)` }}
              ></div>

              {/* PCB Module */}
              <div 
                className="absolute inset-10 bg-slate-800 border-2 border-slate-600 transition-all duration-300 rounded-md"
                style={{ transform: `translateZ(-${explodeLevel * 0.8}px)` }}
              ></div>

              {/* Base */}
              <div 
                className="absolute -inset-6 border-b-4 border-slate-300 rounded-full transition-all duration-300"
                style={{ transform: `translateZ(-${explodeLevel * 1.5}px)` }}
              ></div>
            </div>

            {/* Light Theme Orbit Rings */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 border border-slate-200 rounded-full" style={{ transform: 'rotateX(75deg)' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 border border-slate-100 rounded-full" style={{ transform: 'rotateX(75deg)' }}></div>

          </div>

          <style>{`
            @keyframes scan {
              0%, 100% { top: 0%; opacity: 0; }
              10% { opacity: 1; }
              90% { opacity: 1; }
              50% { top: 100%; }
            }
            .transform-style-preserve-3d {
              transform-style: preserve-3d;
            }
          `}</style>
        </div>

      </div>
    </div>
  );
}