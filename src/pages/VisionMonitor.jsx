import React, { useState, useEffect } from 'react';

export default function VisionMonitor() {
  // --- DYNAMIC STATES ---
  const [activeToggle, setActiveToggle] = useState('Gesture'); // Gesture, Segment, UV
  const [fps, setFps] = useState(60);
  const [accuracy, setAccuracy] = useState(96.5);
  const [gesture, setGesture] = useState({ label: 'Open Palm', confidence: 98.2 });
  
  // Simulating a moving bounding box
  const [boxPos, setBoxPos] = useState({ top: 30, left: 40, width: 25, height: 35 });

  // --- SIMULATION EFFECTS ---
  useEffect(() => {
    // Fluctuate FPS and Accuracy
    const statsInterval = setInterval(() => {
      setFps(Math.floor(Math.random() * (62 - 55 + 1) + 55));
      setAccuracy((Math.random() * (99.9 - 94.0) + 94.0).toFixed(1));
    }, 1000);

    // Simulate bounding box movement and gesture changes
    const visionInterval = setInterval(() => {
      const gestures = ['Open Palm', 'Thumbs Up', 'Pinch', 'Swipe Left'];
      const randomGesture = gestures[Math.floor(Math.random() * gestures.length)];
      setGesture({
        label: randomGesture,
        confidence: (Math.random() * (99.9 - 85.0) + 85.0).toFixed(1)
      });

      setBoxPos({
        top: Math.floor(Math.random() * 40) + 10,
        left: Math.floor(Math.random() * 60) + 10,
        width: Math.floor(Math.random() * 15) + 15,
        height: Math.floor(Math.random() * 20) + 25,
      });
    }, 2500);

    return () => {
      clearInterval(statsInterval);
      clearInterval(visionInterval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 font-sans">
      
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* HEADER */}
        <header className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white text-xl font-bold">👁️</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                S2 <span className="text-teal-600 font-medium mx-1">—</span> Vision Monitor
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">Real-time computer vision analytics</p>
            </div>
          </div>
          
          {/* Module Toggle Pills */}
          <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
            {['Gesture', 'Segment', 'UV'].map((mod) => (
              <button
                key={mod}
                onClick={() => setActiveToggle(mod)}
                className={`px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeToggle === mod 
                    ? 'bg-white text-teal-700 shadow-sm border border-gray-200' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {mod}
              </button>
            ))}
          </div>
        </header>

        {/* MAIN VISION GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* PRIMARY FEED: Live Camera & Bounding Boxes */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex flex-col hover:shadow-md transition-all">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                Live Camera Feed
              </h3>
              <span className="text-[10px] uppercase tracking-wider text-teal-600 bg-teal-50 px-2 py-1 rounded-full border border-teal-200 font-medium">
                YOLO V8 Active
              </span>
            </div>
            
            {/* Camera Feed Placeholder */}
            <div className="relative w-full aspect-video bg-gray-900 rounded-xl overflow-hidden border border-gray-200 shadow-inner">
              {/* Grid Background to simulate depth/calibration */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
              
              {/* Dynamic Bounding Box */}
              <div 
                className="absolute border-2 border-teal-400 bg-teal-500/10 transition-all duration-700 ease-in-out flex flex-col justify-start shadow-lg"
                style={{
                  top: `${boxPos.top}%`,
                  left: `${boxPos.left}%`,
                  width: `${boxPos.width}%`,
                  height: `${boxPos.height}%`
                }}
              >
                <div className="bg-teal-600 text-white text-[10px] font-mono px-2 py-0.5 rounded-tl-md rounded-br-md whitespace-nowrap self-start absolute -top-5 left-0 shadow-sm">
                  {gesture.label} {gesture.confidence}%
                </div>
                {/* Crosshairs inside box */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 border border-teal-300/80 rounded-full"></div>
              </div>
            </div>

            {/* Gesture Info Bar */}
            <div className="mt-5 p-4 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Detected Gesture</p>
                <p className="text-xl font-bold text-gray-800">{gesture.label}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Confidence</p>
                <p className="text-xl font-mono font-semibold text-teal-600">{gesture.confidence}%</p>
              </div>
            </div>
          </div>

          {/* SECONDARY FEEDS & STATS */}
          <div className="flex flex-col gap-6">
            
            {/* FPS & Accuracy Meter */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">Live FPS</p>
                <p className="text-3xl font-mono font-bold text-gray-800">{fps}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">Accuracy</p>
                <p className="text-3xl font-mono font-bold text-teal-600">{accuracy}%</p>
              </div>
            </div>

            {/* Image Segmentation View */}
            <div className={`bg-white rounded-2xl shadow-sm border transition-all duration-200 ${
                activeToggle === 'Segment' ? 'border-teal-300 shadow-md' : 'border-gray-200'
              } p-5 flex-1 flex flex-col`}>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Image Segmentation</h3>
              <div className="flex-1 bg-gray-100 rounded-xl relative overflow-hidden flex items-center justify-center border border-gray-200 min-h-[140px]">
                {/* Simulated segmentation mask */}
                <div className="absolute inset-4 bg-gradient-to-tr from-purple-400/40 via-teal-400/40 to-blue-400/40 blur-md rounded-full animate-pulse"></div>
                <div className="absolute inset-8 bg-white/80 rounded-full z-10 backdrop-blur-sm flex items-center justify-center">
                  <span className="text-xs text-gray-500 font-mono">Mask processing...</span>
                </div>
              </div>
            </div>

            {/* UV Mapping Visualizer */}
            <div className={`bg-white rounded-2xl shadow-sm border transition-all duration-200 ${
                activeToggle === 'UV' ? 'border-teal-300 shadow-md' : 'border-gray-200'
              } p-5 flex-1 flex flex-col`}>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">UV Mapping Path</h3>
              <div className="flex-1 bg-gray-100 rounded-xl relative overflow-hidden border border-gray-200 min-h-[140px] p-3">
                 {/* Simulated UV Grid and Path */}
                 <svg className="w-full h-full text-teal-500/70" viewBox="0 0 100 50">
                    <path 
                      d="M10,25 Q30,5 50,25 T90,25" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeDasharray="4"
                      className="animate-[dash_3s_linear_infinite]"
                    />
                    <circle cx="10" cy="25" r="2.5" fill="#0d9488" />
                    <circle cx="50" cy="25" r="2.5" fill="#0d9488" />
                    <circle cx="90" cy="25" r="2.5" fill="#0d9488" />
                 </svg>
                 <style>{`
                   @keyframes dash {
                     to { stroke-dashoffset: -20; }
                   }
                 `}</style>
              </div>
            </div>

          </div>
        </div>

        {/* Subtle footer */}
        <div className="text-center text-xs text-gray-400 pt-4">
          Vision Monitor — Real-time object detection & segmentation
        </div>
      </div>
    </div>
  );
}