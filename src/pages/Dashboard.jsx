import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

export default function BlazeDashboard() {
  // --- DYNAMIC STATES ---
  const [systemStatus, setSystemStatus] = useState('Standby');
  const [printersActive, setPrintersActive] = useState(0);
  const [jobQueue, setJobQueue] = useState(5);
  
  // New state to hold the raw printer array from the API
  const [printerList, setPrinterList] = useState([]);

  const [modules, setModules] = useState({
    Voice: { status: 'Active', load: 12 },
    Gesture: { status: 'Active', load: 45 },
    Seg: { status: 'Idle', load: 5 },
    UV: { status: 'Active', load: 78 }
  });

  const [logs, setLogs] = useState([
    { id: 1, time: new Date().toLocaleTimeString(), msg: 'SYSTEM INITIALIZED IN STANDBY MODE' }
  ]);

  // --- ACTIONS ---
  const addLog = (message) => {
    const newLog = { id: Date.now(), time: new Date().toLocaleTimeString(), msg: message.toUpperCase() };
    setLogs((prevLogs) => [newLog, ...prevLogs].slice(0, 5));
  };

  const handleAction = (action) => {
    if (action === 'Start') {
      setSystemStatus('Online');
      addLog('System ONLINE. Vision and Voice modules active.');
    } else if (action === 'Pause') {
      setSystemStatus('Standby');
      addLog('System STANDBY. Retaining job queue.');
    } else if (action === 'Stop') {
      setSystemStatus('Fault');
      addLog('System FAULT. Manual intervention required.');
    }
  };

  // --- API FETCHING LOGIC ---
  useEffect(() => {
    const fetchPrinters = async () => {
      try {
        const token = localStorage.getItem("token")
        const response = await axios.get('http://127.0.0.1:8000/printer',{
          headers :{
            Authorization : `Bearer ${token}`
          }
        });
        const printers = response.data;
        
        setPrinterList(printers);

        // Calculate how many printers are actively available or printing
        const activeCount = printers.filter(p => p.status === 'Printing' || p.status === 'Idle').length;
        setPrintersActive(activeCount);

      } catch (error) {
        console.error("Error fetching printer data:", error);
      }
    };

    fetchPrinters();
    const intervalId = setInterval(fetchPrinters, 5000);
    return () => clearInterval(intervalId);
  }, []);

  // Simulate dynamic module load changes
  useEffect(() => {
    let interval;
    if (systemStatus === 'Online') {
      interval = setInterval(() => {
        setModules(prev => ({
          Voice: { ...prev.Voice, load: Math.floor(Math.random() * 30) + 10 },
          Gesture: { ...prev.Gesture, load: Math.floor(Math.random() * 60) + 20 },
          Seg: { ...prev.Seg, load: Math.floor(Math.random() * 80) + 10 },
          UV: { ...prev.UV, load: Math.floor(Math.random() * 40) + 40 }
        }));
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [systemStatus]);

  // --- THEME HELPERS ---
  const getStatusStyles = (status) => {
    switch (status) {
      case 'Online': 
        return { 
          border: 'border-[#00f0ff]/50', 
          text: 'text-[#00f0ff]', 
          glow: 'shadow-[0_0_20px_rgba(0,240,255,0.15)]',
          bg: 'bg-[#00f0ff]/10',
          dot: 'bg-[#00f0ff]'
        };
      case 'Fault': 
        return { 
          border: 'border-[#ff00c8]/50', 
          text: 'text-[#ff00c8]', 
          glow: 'shadow-[0_0_20px_rgba(255,0,200,0.15)]',
          bg: 'bg-[#ff00c8]/10',
          dot: 'bg-[#ff00c8]'
        };
      default: 
        return { 
          border: 'border-[#0066ff]/50', 
          text: 'text-[#0066ff]', 
          glow: 'shadow-[0_0_20px_rgba(0,102,255,0.15)]',
          bg: 'bg-[#0066ff]/10',
          dot: 'bg-[#0066ff]'
        };
    }
  };

  // --- ROUTING LOGIC ---
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Vision',    path: '/vision-monitor' },
    { label: 'Voice',     path: '/voice-interface' },
    { label: 'Selection', path: '/selection-screen' },
    { label: 'Printers',  path: '/printer-control' },
    { label: 'Faults',    path: '/fault-monitor' },
    { label: 'Analytics', path: '/analytics' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-black text-[#e0e8f0] font-['Rajdhani',_sans-serif] relative overflow-x-hidden select-none">
      
      {/* --- INJECT FONTS & AMBIENT EFFECTS --- */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&family=Orbitron:wght@400;500;600;700&display=swap');
        .scanlines { background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,240,255,0.015) 2px, rgba(0,240,255,0.015) 4px); }
        .vignette { background: radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.75) 100%); }
        .hud-corner-tl { position: absolute; top: -1px; left: -1px; width: 12px; height: 12px; border-top: 2px solid #00f0ff; border-left: 2px solid #00f0ff; opacity: 0.7; }
        .hud-corner-tr { position: absolute; top: -1px; right: -1px; width: 12px; height: 12px; border-top: 2px solid #00f0ff; border-right: 2px solid #00f0ff; opacity: 0.7; }
        .hud-corner-bl { position: absolute; bottom: -1px; left: -1px; width: 12px; height: 12px; border-bottom: 2px solid #00f0ff; border-left: 2px solid #00f0ff; opacity: 0.7; }
        .hud-corner-br { position: absolute; bottom: -1px; right: -1px; width: 12px; height: 12px; border-bottom: 2px solid #00f0ff; border-right: 2px solid #00f0ff; opacity: 0.7; }
      `}</style>

      <div className="scanlines fixed inset-0 pointer-events-none z-40"></div>
      <div className="vignette fixed inset-0 pointer-events-none z-30"></div>

      {/* Main Container - Elevated above effects */}
      <div className="max-w-7xl mx-auto space-y-6 p-6 relative z-50">
        
        {/* HEADER & NAV - Holographic HUD Theme */}
        <header className="bg-black/40 backdrop-blur-md border border-[#00f0ff]/20 p-5 flex flex-col md:flex-row justify-between items-center gap-4 relative">
          <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
          <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>
          
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 border border-[#00f0ff] bg-[#00f0ff]/10 shadow-[0_0_15px_rgba(0,240,255,0.2)] flex items-center justify-center relative">
               <span className="text-[#00f0ff] text-2xl font-bold font-['Orbitron']">B</span>
            </div>
            <div>
              <h1 className="text-[20px] font-bold text-[#00f0ff] tracking-[6px] uppercase font-['Orbitron'] [text-shadow:0_0_10px_rgba(0,240,255,0.3)]">
                Blaze <span className="text-[#e0e8f0]">Dashboard</span>
              </h1>
              <p className="text-[10px] text-[#00f0ff]/50 mt-0.5 tracking-[4px] uppercase">Antigraphic Systems · v3.1</p>
            </div>
          </div>
          
          {/* Navigation Pills */}
          <nav className="flex flex-wrap gap-2 justify-center">
            {navItems.map((item) => (
              <button 
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`px-4 py-2 text-[11px] font-medium tracking-[3px] uppercase transition-all duration-300 ${
                  isActive(item.path)
                    ? 'text-[#00f0ff] border border-[#00f0ff]/60 bg-[#00f0ff]/10 shadow-[0_0_12px_rgba(0,240,255,0.15)]' 
                    : 'text-[#00f0ff]/40 border border-transparent hover:text-[#00f0ff] hover:border-[#00f0ff]/30 hover:bg-[#00f0ff]/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        {/* TOP ROW: SYSTEM STATUS & QUICK ACTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* System Status Card */}
          <div className={`lg:col-span-2 relative bg-black/40 backdrop-blur-sm border p-6 flex flex-col justify-center transition-all ${getStatusStyles(systemStatus).border} ${getStatusStyles(systemStatus).glow}`}>
            <div className="hud-corner-tl"></div><div className="hud-corner-br"></div>
            
            <p className="text-[10px] font-semibold uppercase tracking-[5px] text-[#00f0ff]/50 mb-3">System Core Status</p>
            <div className="flex items-center gap-5">
              <div className="relative flex h-6 w-6">
                {systemStatus === 'Online' && (
                  <span className="animate-ping absolute inline-flex h-full w-full bg-[#00f0ff] opacity-40"></span>
                )}
                <span className={`relative inline-flex h-6 w-6 border ${getStatusStyles(systemStatus).border} ${getStatusStyles(systemStatus).bg} shadow-[0_0_10px_currentColor]`}>
                   <span className={`absolute inset-1.5 ${getStatusStyles(systemStatus).dot}`}></span>
                </span>
              </div>
              <h2 className={`text-4xl font-['Orbitron'] font-bold tracking-[8px] uppercase ${getStatusStyles(systemStatus).text} [text-shadow:0_0_15px_currentColor]`}>
                {systemStatus}
              </h2>
            </div>
            <div className="mt-4 border-t border-[#00f0ff]/10 pt-3">
              <span className="text-[11px] text-[#00f0ff]/60 tracking-[2px] uppercase">
                {systemStatus === 'Online' ? 'SYS.01 // ALL OPTICS AND MOTORS NOMINAL' : systemStatus === 'Fault' ? 'ERR.99 // INTERVENTION REQUIRED' : 'SYS.00 // AWAITING COMMAND'}
              </span>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="relative bg-black/40 backdrop-blur-sm border border-[#00f0ff]/20 p-5 flex flex-col gap-4">
            <div className="hud-corner-tr"></div><div className="hud-corner-bl"></div>
            
            <p className="text-[10px] font-semibold text-[#00f0ff]/50 uppercase tracking-[5px]">Override Commands</p>
            <div className="grid grid-cols-1 gap-3 h-full">
              <button 
                onClick={() => handleAction('Start')} 
                className="py-2.5 bg-transparent border border-[#00f0ff]/40 text-[#00f0ff] text-[11px] font-['Orbitron'] tracking-[4px] uppercase hover:bg-[#00f0ff]/10 hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all"
              >
                [ INIT ] START
              </button>
              <button 
                onClick={() => handleAction('Pause')} 
                className="py-2.5 bg-transparent border border-[#0066ff]/40 text-[#0066ff] text-[11px] font-['Orbitron'] tracking-[4px] uppercase hover:bg-[#0066ff]/10 hover:shadow-[0_0_15px_rgba(0,102,255,0.2)] transition-all"
              >
                [ HOLD ] PAUSE
              </button>
              <button 
                onClick={() => handleAction('Stop')} 
                className="py-2.5 bg-transparent border border-[#ff00c8]/40 text-[#ff00c8] text-[11px] font-['Orbitron'] tracking-[4px] uppercase hover:bg-[#ff00c8]/10 hover:shadow-[0_0_15px_rgba(255,0,200,0.2)] transition-all"
              >
                [ HALT ] STOP
              </button>
            </div>
          </div>
        </div>

        {/* MIDDLE ROW: MODULES & STATS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Module Cards Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {Object.entries(modules).map(([name, data]) => (
              <div key={name} className="relative bg-black/40 backdrop-blur-sm border border-[#00f0ff]/10 p-5 hover:border-[#00f0ff]/40 hover:shadow-[0_0_20px_rgba(0,240,255,0.05)] transition-all group">
                <div className="hud-corner-tl"></div>
                
                <div className="flex justify-between items-start mb-5">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 border border-[#00f0ff]/30 bg-[#00f0ff]/5 flex items-center justify-center text-[#00f0ff]">
                      {name === 'Voice' && '🎤'}
                      {name === 'Gesture' && '✋'}
                      {name === 'Seg' && '🔍'}
                      {name === 'UV' && '☀️'}
                    </div>
                    <h3 className="font-['Orbitron'] text-[14px] text-[#e0e8f0] tracking-[3px] uppercase">{name} MOD</h3>
                  </div>
                  <span className={`text-[9px] px-2 py-1 tracking-[2px] uppercase border ${
                    data.status === 'Active' 
                      ? 'border-[#00f0ff]/50 text-[#00f0ff] bg-[#00f0ff]/10 shadow-[0_0_10px_rgba(0,240,255,0.1)]' 
                      : 'border-[#0066ff]/30 text-[#0066ff] bg-transparent'
                  }`}>
                    {data.status}
                  </span>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-[#00f0ff]/60 mb-2 uppercase tracking-[2px]">
                    <span>Process Load</span>
                    <span className="font-['Orbitron'] text-[#00f0ff]">{data.load}%</span>
                  </div>
                  <div className="w-full bg-black border border-[#00f0ff]/20 h-1.5 relative overflow-hidden">
                    <div 
                      className="absolute top-0 left-0 h-full bg-[linear-gradient(90deg,#0066ff,#00f0ff)] shadow-[0_0_10px_#00f0ff] transition-all duration-500 ease-out" 
                      style={{ width: `${data.load}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Printer & Queue Stats */}
          <div className="flex flex-col gap-6">
            <div className="relative bg-black/40 backdrop-blur-sm border border-[#00f0ff]/20 p-6 flex flex-col items-center text-center">
              <div className="hud-corner-tr"></div>
              
              <h3 className="text-[10px] font-semibold text-[#00f0ff]/50 uppercase tracking-[4px]">Active Fabricators</h3>
              <p className="text-4xl font-['Orbitron'] text-[#00f0ff] mt-3 [text-shadow:0_0_15px_rgba(0,240,255,0.3)]">
                {printersActive}<span className="text-xl text-[#00f0ff]/40">/3</span>
              </p>
              <div className="mt-4 w-full border-t border-b border-[#00f0ff]/20 h-2 bg-[#00f0ff]/5 relative">
                <div className="absolute top-0 left-0 h-full bg-[#00f0ff]/80 shadow-[0_0_8px_#00f0ff]" style={{ width: `${(printersActive / 3) * 100}%` }}></div>
              </div>
            </div>
            
            <div className="relative bg-black/40 backdrop-blur-sm border border-[#00f0ff]/20 p-6 flex flex-col items-center text-center">
              <div className="hud-corner-br"></div>

              <h3 className="text-[10px] font-semibold text-[#00f0ff]/50 uppercase tracking-[4px]">Queue Buffer</h3>
              <p className="text-4xl font-['Orbitron'] text-[#0066ff] mt-3 [text-shadow:0_0_15px_rgba(0,102,255,0.3)]">{jobQueue}</p>
              
              <div className="flex gap-2 mt-5 w-full">
                <button 
                  onClick={() => setJobQueue(q => q + 1)} 
                  className="flex-1 py-2 bg-transparent border border-[#00f0ff]/30 hover:bg-[#00f0ff]/10 text-[#00f0ff] text-[10px] uppercase tracking-[2px] transition-all"
                >
                  [+] INJECT
                </button>
                <button 
                  onClick={() => setJobQueue(q => Math.max(0, q - 1))} 
                  className="flex-1 py-2 bg-transparent border border-[#ff00c8]/30 hover:bg-[#ff00c8]/10 text-[#ff00c8] text-[10px] uppercase tracking-[2px] transition-all"
                >
                  [-] PURGE
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: RECENT LOGS */}
        <div className="relative bg-black/60 backdrop-blur-md border border-[#00f0ff]/20 overflow-hidden">
          <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
          <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>
          
          <div className="px-6 py-3 border-b border-[#00f0ff]/20 flex justify-between items-center bg-[#00f0ff]/5">
            <div className="flex items-center gap-3">
              <h3 className="font-['Orbitron'] text-[12px] text-[#00f0ff] tracking-[4px] uppercase">Telemetry Log</h3>
              <span className="text-[9px] text-[#00f0ff]/60 border border-[#00f0ff]/30 px-2 py-0.5 tracking-[2px]">T-MINUS 5</span>
            </div>
            <div className="text-[10px] text-[#ff00c8] animate-pulse tracking-[3px] uppercase">Recieving</div>
          </div>
          
          <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
            {logs.map((log, idx) => (
              <div 
                key={log.id} 
                className={`flex gap-4 p-3 text-[12px] font-medium tracking-[1px] transition-all ${
                  idx === 0 
                    ? 'bg-[#00f0ff]/10 border-l-2 border-[#00f0ff] text-[#e0e8f0] shadow-[inset_20px_0_30px_-20px_rgba(0,240,255,0.2)]' 
                    : 'bg-transparent border-l-2 border-[#0066ff]/30 text-[#e0e8f0]/60'
                }`}
              >
                <span className="text-[#00f0ff] font-['Orbitron'] w-24 shrink-0">[{log.time}]</span>
                <span>{log.msg}</span>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-center text-[#00f0ff]/40 italic py-8 tracking-[2px] text-[11px] uppercase">Data stream empty.</div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] text-[#00f0ff]/30 pt-2 tracking-[6px] uppercase font-['Orbitron']">
          Antigraphic Diagnostic Dashboard // Operational
        </div>
      </div>
    </div>
  );
}