import React, { useState, useEffect, memo, useCallback, useRef } from 'react';
import { Activity, Camera, AlertTriangle, Power, Terminal, X } from 'lucide-react';
import { useNavigate } from "react-router-dom";

const BROKEN_REFERENCE_IMAGES = [
  { id: 1, src: null, label: "Cracked Housing"  },
  { id: 2, src: null, label: "Burnt Contact"     },
  { id: 3, src: null, label: "Broken Actuator"   },
  { id: 4, src: null, label: "Missing Pin"       },
  { id: 5, src: null, label: "Deformed Body"     },
  { id: 6, src: null, label: "Corroded Terminal" },
];

// ══════════════════════════════════════════════════════════════════════════════
// BROKEN ALERT POPUP
// ══════════════════════════════════════════════════════════════════════════════
const BrokenAlertPopup = memo(({ onDismiss }) => {
  const [showModels, setShowModels] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm" onClick={onDismiss} />

      {/* Panel */}
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-md bg-black border border-[#ff3366] relative overflow-hidden"
          style={{ boxShadow: "0 0 60px rgba(255,51,102,0.4), inset 0 0 40px rgba(255,51,102,0.05)" }}
          onClick={e => e.stopPropagation()}
        >
          {/* top glow bar */}
          <div className="h-1 bg-gradient-to-r from-transparent via-[#ff3366] to-transparent animate-pulse" />

          {/* corner brackets */}
          {[["top-0 left-0","border-t-2 border-l-2"],["top-0 right-0","border-t-2 border-r-2"],
            ["bottom-0 left-0","border-b-2 border-l-2"],["bottom-0 right-0","border-b-2 border-r-2"]
          ].map(([pos, cls], i) => (
            <div key={i} className={`absolute ${pos} w-4 h-4 border-[#ff3366]/60 ${cls}`} />
          ))}

          {/* Close button */}
          <button
            onClick={onDismiss}
            className="absolute top-3 right-3 text-[#ff3366]/50 hover:text-[#ff3366] transition-colors z-10"
          >
            <X className="w-4 h-4" />
          </button>

          {/* ── Main alert content ── */}
          <div className="px-8 py-8 flex flex-col items-center text-center">
            {/* pulsing icon */}
            <div className="relative mb-5">
              <div className="absolute inset-0 rounded-full bg-[#ff3366]/20 animate-ping" />
              <div className="relative w-16 h-16 rounded-full bg-[#ff3366]/10 border border-[#ff3366]/40 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-[#ff3366]" />
              </div>
            </div>

            <h2
              className="font-orbitron text-[#ff3366] text-lg tracking-[6px] uppercase mb-2"
              style={{ textShadow: "0 0 20px rgba(255,51,102,0.7)" }}
            >
              BROKEN DETECTED
            </h2>

            <p className="font-rajdhani text-[#e0e8f0]/50 text-xs tracking-[2px] uppercase mb-8">
              A defective switch was identified by the classifier.
            </p>

            {/* Buttons */}
            <div className="flex flex-col gap-3 w-full">
              <button
                onClick={() => navigate("/model-gallery")}

                className="w-full py-3 border border-[#ff3366] text-[#ff3366] font-orbitron text-[10px] tracking-[4px] uppercase
                           hover:bg-[#ff3366]/10 transition-all duration-200"
              >
                {showModels ? 'HIDE MODELS' : 'SHOW NEW MODELS'}
              </button>
              <button
                onClick={onDismiss}
                className="w-full py-3 border border-white/10 text-white/40 font-orbitron text-[10px] tracking-[4px] uppercase
                           hover:border-white/20 hover:text-white/60 transition-all duration-200"
              >
                ACKNOWLEDGE
              </button>
            </div>
          </div>

          {/* ── Reference model images (toggled) ── */}
          {showModels && (
            <div className="border-t border-[#ff3366]/20 px-6 py-5">
              <p className="font-orbitron text-[8px] tracking-[4px] text-[#ff3366]/40 uppercase mb-4 text-center">
                Known Defect Reference
              </p>
              <div className="grid grid-cols-3 gap-2">
                {BROKEN_REFERENCE_IMAGES.map(img => (
                  <div key={img.id} className="border border-[#ff3366]/20 overflow-hidden">
                    <div className="aspect-video bg-[#ff3366]/5 flex items-center justify-center">
                      {img.src ? (
                        <img src={img.src} alt={img.label} className="w-full h-full object-cover" />
                      ) : (
                        <svg viewBox="0 0 64 48" className="w-10 opacity-25" fill="none">
                          <rect x="4" y="12" width="56" height="24" rx="12" stroke="#ff3366" strokeWidth="2"/>
                          <circle cx="22" cy="24" r="8" stroke="#ff3366" strokeWidth="1.5" strokeDasharray="3 2"/>
                          <line x1="30" y1="8" x2="36" y2="40" stroke="#ff3366" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      )}
                    </div>
                    <div className="px-1.5 py-1 border-t border-[#ff3366]/10">
                      <span className="font-orbitron text-[7px] tracking-[1px] text-[#ff3366]/50 uppercase">{img.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="h-px bg-gradient-to-r from-transparent via-[#ff3366]/30 to-transparent" />
        </div>
      </div>
    </>
  );
});

// ══════════════════════════════════════════════════════════════════════════════
// STREAM COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const ApiStream = memo(({ isOnline, streamKey }) => {
  if (!isOnline) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-[#ff3366]/60">
        <AlertTriangle className="w-12 h-12 mb-4 opacity-80" />
        <p className="font-orbitron tracking-[6px] text-sm">OPTICS OFFLINE</p>
      </div>
    );
  }
  return (
    <img key={streamKey}
      src={`http://localhost:8000/api/vision/live-feed?t=${streamKey}`}
      alt="Live Inference Stream"
      className="w-full h-full object-cover mix-blend-screen opacity-80"
      loading="eager" decoding="async" crossOrigin="anonymous"
    />
  );
}, (prev, next) =>
  prev.isOnline === next.isOnline && prev.streamKey === next.streamKey
);

// ══════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
export default function Vision() {
  const [isOnline,      setIsOnline]      = useState(false);
  const [fps,           setFps]           = useState(0);
  const [streamKey,     setStreamKey]     = useState(Date.now());
  const [backendStatus, setBackendStatus] = useState({ active: false, connections: 0, camera_initialized: false });
  const [showAlert,     setShowAlert]     = useState(false);
  const [eventLog,      setEventLog]      = useState([]);

  const frameRef    = useRef(null);
  const lastTimeRef = useRef(performance.now());
  const isOnlineRef = useRef(false);
  useEffect(() => { isOnlineRef.current = isOnline; }, [isOnline]);

  const pushLog = useCallback((tag, color, msg) => {
    const ts = new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setEventLog(prev => [{ ts, tag, color, msg, id: Date.now() }, ...prev].slice(0, 30));
  }, []);

  // Status polling
  useEffect(() => {
    if (!isOnline) { setBackendStatus({ active: false, connections: 0, camera_initialized: false }); return; }
    const id = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:8000/api/vision/status');
        if (res.ok) {
          const data = await res.json();
          setBackendStatus(data);
          if (!data.active) setIsOnline(false);
        }
      } catch {}
    }, 2000);
    return () => clearInterval(id);
  }, [isOnline]);

  // Broken-alert polling — created once, checks ref internally
  useEffect(() => {
    const id = setInterval(async () => {
      if (!isOnlineRef.current) return;
      try {
        const res = await fetch('http://localhost:8000/api/vision/broken-alert');
        if (!res.ok) return;
        const data = await res.json();
        if (data.broken_detected) {
          setShowAlert(true);
          pushLog("BROKEN", "#ff3366", "Broken switch detected — alert triggered.");
        }
      } catch {}
    }, 1000);
    return () => clearInterval(id);
  }, [pushLog]);

  // FPS
  const updateFPS = useCallback(() => {
    let frameCount = 0;
    const count = (now) => {
      frameCount++;
      const elapsed = now - lastTimeRef.current;
      if (elapsed >= 1000) {
        setFps(Math.min(Math.round((frameCount * 1000) / elapsed), 60));
        frameCount = 0;
        lastTimeRef.current = now;
      }
      if (isOnlineRef.current) frameRef.current = requestAnimationFrame(count);
    };
    frameRef.current = requestAnimationFrame(count);
  }, []);

  useEffect(() => {
    if (isOnline) { lastTimeRef.current = performance.now(); updateFPS(); }
    else { if (frameRef.current) cancelAnimationFrame(frameRef.current); setFps(0); }
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [isOnline, updateFPS]);

  const handleToggleStream = useCallback(async () => {
    try {
      if (!isOnline) {
        await fetch('http://localhost:8000/api/vision/start-stream', { method: 'POST' });
        setStreamKey(Date.now()); setIsOnline(true);
        pushLog("API_CONN", "#00f0ff", "Connected to inference engine.");
      } else {
        await fetch('http://localhost:8000/api/vision/stop-stream', { method: 'POST' });
        setIsOnline(false);
        pushLog("API_DISC", "#ff3366", "Stream safely terminated.");
      }
    } catch (err) { console.error(err); }
  }, [isOnline, pushLog]);

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (isOnlineRef.current)
        fetch('http://localhost:8000/api/vision/stop-stream', { method: 'POST', keepalive: true }).catch(console.error);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-black text-[#e0e8f0] overflow-hidden select-none">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700&family=Rajdhani:wght@300;400;500;600;700&display=swap');
        .font-orbitron { font-family: 'Orbitron', monospace; }
        .font-rajdhani { font-family: 'Rajdhani', sans-serif; }
        .scanlines { background: repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,240,255,0.03) 2px,rgba(0,240,255,0.03) 4px); pointer-events: none; }
        .vignette  { background: radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.85) 100%); pointer-events: none; }
        .text-glow { text-shadow: 0 0 15px rgba(0,240,255,0.4); }
        .box-glow  { box-shadow: 0 0 22px rgba(0,240,255,0.12), inset 0 0 18px rgba(0,240,255,0.04); }
        img { image-rendering: crisp-edges; }
        .custom-scrollbar::-webkit-scrollbar { width: 2px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,240,255,0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,240,255,0.3); }
        .gpu-accelerated { transform: translateZ(0); backface-visibility: hidden; }
      `}</style>

      {showAlert && <BrokenAlertPopup onDismiss={() => setShowAlert(false)} />}

      <div className="fixed inset-0 pointer-events-none z-40 scanlines" />
      <div className="fixed inset-0 pointer-events-none z-30 vignette" />

      {[["top-4 left-4","0,14 0,0 14,0"],["top-4 right-4","22,0 36,0 36,14"],
        ["bottom-4 left-4","0,22 0,36 14,36"],["bottom-4 right-4","22,36 36,36 36,22"]
      ].map(([pos, pts], i) => (
        <div key={i} className={`fixed ${pos} z-50 pointer-events-none opacity-50`}>
          <svg viewBox="0 0 36 36" className="w-9 h-9">
            <polyline points={pts} fill="none" stroke="#00f0ff" strokeWidth="1.5" opacity="0.6"/>
          </svg>
        </div>
      ))}

      <div className="relative z-20 p-8 flex flex-col h-screen font-rajdhani gpu-accelerated">

        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="font-orbitron text-xl font-medium tracking-[8px] uppercase text-[#00f0ff] text-glow flex items-center gap-3">
              <Camera className="w-5 h-5" /> BLAZE AI Vision
            </h1>
            <p className="text-[10px] tracking-[5px] uppercase text-[#00f0ff]/40 mt-1">API Inference Pipeline · v5.0</p>
          </div>
          <button onClick={handleToggleStream}
            className={`flex items-center gap-3 px-5 py-2 backdrop-blur-sm transition-all duration-300 z-50 ${
              isOnline ? 'bg-[#00f0ff]/10 border border-[#00f0ff] box-glow text-[#00f0ff]'
                       : 'bg-black border border-[#ff3366]/50 text-[#ff3366] hover:bg-[#ff3366]/10'
            }`}>
            <Power className="w-4 h-4" />
            <span className="text-[11px] font-medium tracking-[4px] uppercase mt-0.5">
              {isOnline ? 'SHUTDOWN OPTICS' : 'INITIALIZE API FEED'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 flex-grow overflow-hidden">

          <div className="lg:col-span-3 flex flex-col gap-4 relative">
            <div className={`relative w-full h-full bg-black/40 border flex items-center justify-center backdrop-blur-sm transition-colors duration-500 overflow-hidden ${
              isOnline ? 'border-[#00f0ff]/20 box-glow' : 'border-[#ff3366]/20'
            }`}>
              {[["top-0 left-0","border-t-2 border-l-2"],["top-0 right-0","border-t-2 border-r-2"],
                ["bottom-0 left-0","border-b-2 border-l-2"],["bottom-0 right-0","border-b-2 border-r-2"]
              ].map(([pos, cls], i) => (
                <div key={i} className={`absolute ${pos} w-5 h-5 z-10 ${isOnline?`border-[#00f0ff]/60 ${cls}`:`border-[#ff3366]/60 ${cls}`}`} />
              ))}

              <ApiStream isOnline={isOnline} streamKey={streamKey} />

              {isOnline && (
                <>
                  <div className="absolute top-4 left-4 flex gap-3 pointer-events-none z-10">
                    <span className="bg-black/60 border border-[#ff3366]/50 text-[#ff3366] text-[10px] tracking-[3px] px-3 py-1.5 flex items-center gap-2 backdrop-blur-md">
                      <div className="w-1.5 h-1.5 bg-[#ff3366] rounded-full animate-pulse shadow-[0_0_8px_#ff3366]" /> API LIVE
                    </span>
                    <span className="bg-black/60 border border-[#00f0ff]/30 text-[#00f0ff] text-[10px] tracking-[3px] px-3 py-1.5 backdrop-blur-md uppercase">
                      YOLOv8 Classifier
                    </span>
                  </div>
                  <div className="absolute top-4 right-4 pointer-events-none z-10">
                    <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-[8px] tracking-[2px] text-white/60">REC</span>
                    </div>
                  </div>
                </>
              )}
              <div className="absolute bottom-4 right-4 pointer-events-none z-10">
                <span className={`font-orbitron text-[10px] tracking-[4px] ${isOnline?'text-[#00f0ff]/40':'text-[#ff3366]/30'}`}>
                  CAM_01_INFERENCE
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">

            <div className={`bg-[#00f0ff]/[0.02] border p-5 flex flex-col items-center justify-center relative overflow-hidden ${isOnline?'border-[#00f0ff]/20':'border-[#ff3366]/20'}`}>
              <Activity className={`w-5 h-5 mb-3 opacity-80 ${isOnline?'text-[#00f0ff]':'text-[#ff3366]'}`} />
              <span className={`font-orbitron text-3xl font-semibold text-glow ${isOnline?'text-[#00f0ff]':'text-[#ff3366]'}`}>{fps}</span>
              <span className={`text-[9px] uppercase tracking-[4px] mt-2 ${isOnline?'text-[#00f0ff]/50':'text-[#ff3366]/50'}`}>UI Framerate</span>
              {isOnline && <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00f0ff]/50 to-transparent" />}
            </div>

            <div className={`bg-[#00f0ff]/[0.02] border p-5 ${isOnline?'border-[#00f0ff]/20':'border-[#ff3366]/20'}`}>
              <h3 className={`text-[9px] font-medium uppercase tracking-[5px] mb-3 flex items-center gap-2 ${isOnline?'text-[#00f0ff]/40':'text-[#ff3366]/40'}`}>
                <Terminal className="w-3 h-3" /> System Status
              </h3>
              <div className="space-y-3">
                {[
                  ["Status",       isOnline?'OPERATIONAL':'STANDBY',               isOnline?'text-[#00f0ff]':'text-[#ff3366]'],
                  ["Hardware",     backendStatus.camera_initialized?'CAM_LOCKED':'RELEASED', backendStatus.camera_initialized?'text-white/60':'text-[#ff3366]/80'],
                  ["Active Links", backendStatus.connections>0?`0${backendStatus.connections}`:'00', 'text-white/60'],
                ].map(([lbl,val,cls]) => (
                  <div key={lbl} className="flex items-center justify-between text-[10px]">
                    <span className="uppercase tracking-[2px] text-white/40">{lbl}</span>
                    <span className={`font-orbitron tracking-[2px] ${cls}`}>{val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`bg-[#00f0ff]/[0.02] border p-5 flex-grow flex flex-col ${isOnline?'border-[#00f0ff]/20':'border-[#ff3366]/20'}`}>
              <h3 className={`text-[10px] font-medium uppercase tracking-[5px] mb-4 flex items-center gap-2 ${isOnline?'text-[#00f0ff]/40':'text-[#ff3366]/40'}`}>
                <Terminal className="w-3 h-3" /> Event Log
              </h3>
              <div className="space-y-3 flex-grow overflow-y-auto custom-scrollbar">
                {eventLog.length === 0
                  ? <div className="flex items-start gap-3 text-[10px]">
                      <span className="text-[#ff3366]/40 font-orbitron whitespace-nowrap">
                        {new Date().toLocaleTimeString([], {hour12:false,hour:"2-digit",minute:"2-digit",second:"2-digit"})}
                      </span>
                      <p className="text-[#e0e8f0]/80 uppercase">
                        <span className="text-[#ff3366] font-bold">API_DISC</span> // Awaiting initialization.
                      </p>
                    </div>
                  : eventLog.map(e => (
                    <div key={e.id} className="flex items-start gap-3 text-[10px]">
                      <span className="font-orbitron whitespace-nowrap" style={{color:e.color+'66'}}>{e.ts}</span>
                      <p className="text-[#e0e8f0]/80 uppercase">
                        <span className="font-bold" style={{color:e.color}}>{e.tag}</span> // {e.msg}
                      </p>
                    </div>
                  ))
                }
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}