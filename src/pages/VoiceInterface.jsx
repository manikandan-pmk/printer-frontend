import React, { useState, useEffect } from 'react';

export default function VoiceInterface() {
  // --- DYNAMIC STATES ---
  const [isListening, setIsListening] = useState(true);
  const [voiceFeedback, setVoiceFeedback] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  
  const [currentCommand, setCurrentCommand] = useState({
    interpreted: 'Awaiting input...',
    action: 'None'
  });

  const [history, setHistory] = useState([
    { id: 1, time: '11:22 AM', text: 'Pause all printers', conf: 94.2, action: 'System Paused' },
    { id: 2, time: '11:15 AM', text: 'Show vision monitor', conf: 98.5, action: 'Navigated to S2' }
  ]);

  // --- SIMULATION EFFECTS ---
  useEffect(() => {
    let typeInterval;
    let finalizeTimeout;

    if (isListening) {
      // Simulate live confidence fluctuations while listening
      const confInterval = setInterval(() => {
        setConfidence((Math.random() * (99.9 - 88.0) + 88.0).toFixed(1));
      }, 500);

      // Simulate someone speaking after a brief delay
      const phrase = "Assign job number four to the fastest printer";
      let charIndex = 0;
      
      const startDelay = setTimeout(() => {
        typeInterval = setInterval(() => {
          if (charIndex <= phrase.length) {
            setTranscript(phrase.slice(0, charIndex));
            charIndex++;
          } else {
            clearInterval(typeInterval);
            // Finalize the command
            setCurrentCommand({
              interpreted: 'Assign Job #04 -> Min Time Printer',
              action: 'Trigger Time-Selection (S4)'
            });
            
            // Add to history and reset
            finalizeTimeout = setTimeout(() => {
              setHistory(prev => [
                {
                  id: Date.now(),
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  text: phrase,
                  conf: 97.4,
                  action: 'Trigger Time-Selection (S4)'
                },
                ...prev
              ].slice(0, 5)); // Keep last 5
              
              setTranscript('');
              setCurrentCommand({ interpreted: 'Awaiting input...', action: 'None' });
            }, 2500);
          }
        }, 50); // Typing speed
      }, 1500);

      return () => {
        clearInterval(confInterval);
        clearInterval(typeInterval);
        clearTimeout(startDelay);
        clearTimeout(finalizeTimeout);
      };
    } else {
      setConfidence(0);
      setTranscript('');
      setCurrentCommand({ interpreted: 'Microphone muted', action: 'None' });
    }
  }, [isListening]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 font-sans">
      
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-xl font-bold tracking-wide">
              S3 <span className="text-teal-600 font-medium mx-2">—</span> Voice Interface
            </h1>
          </div>
          
          {/* Voice Feedback Toggle */}
          <div className="flex items-center gap-3 bg-slate-100 px-4 py-2 rounded-lg border border-slate-200">
            <span className="text-sm font-medium text-slate-600">Voice Feedback</span>
            <button 
              onClick={() => setVoiceFeedback(!voiceFeedback)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${voiceFeedback ? 'bg-teal-500' : 'bg-slate-300'}`}
            >
              <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${voiceFeedback ? 'translate-x-5' : 'translate-x-1'}`} />
            </button>
          </div>
        </header>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT COLUMN: Input & Live Processing */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Waveform & Mic Control */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[200px]">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-6 self-start w-full border-b border-slate-100 pb-2">Mic Input Visualizer</h3>
              
              <div className="flex items-center gap-6 mb-6">
                <button 
                  onClick={() => setIsListening(!isListening)}
                  className={`p-4 rounded-full transition-all shadow-md ${isListening ? 'bg-rose-100 text-rose-600 border border-rose-200 animate-pulse' : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'}`}
                >
                  {/* Mic Icon Placeholder */}
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
                </button>

                {/* Live Waveform */}
                <div className="flex items-center gap-1 h-16 w-64 px-4 bg-slate-50 rounded-lg border border-slate-100">
                  {[...Array(20)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-2 rounded-full transition-all duration-75 ${isListening ? 'bg-teal-500' : 'bg-slate-300 h-1'}`}
                      style={{ 
                        height: isListening ? `${Math.max(10, Math.random() * 100)}%` : '4px',
                        opacity: isListening ? Math.random() * 0.5 + 0.5 : 0.5
                      }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Speech-to-Text Transcript Display */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-[140px] flex flex-col justify-center">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2">Live Transcript</h3>
              <p className="text-2xl text-slate-700 font-light leading-relaxed min-h-[2.5rem]">
                {isListening && transcript === '' && <span className="text-slate-400 italic text-lg">Listening...</span>}
                {transcript}
                {isListening && transcript.length > 0 && <span className="animate-pulse inline-block w-2 h-6 bg-teal-500 ml-1 translate-y-1"></span>}
              </p>
            </div>

            {/* Interpreted Command & Action */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-800 text-white p-5 rounded-xl border border-slate-700 shadow-md">
                <h3 className="text-xs uppercase tracking-wider text-slate-400 mb-2">Command Interpreted</h3>
                <p className="text-lg font-medium text-teal-400">{currentCommand.interpreted}</p>
              </div>
              <div className="bg-teal-50 p-5 rounded-xl border border-teal-200 shadow-sm">
                <h3 className="text-xs uppercase tracking-wider text-teal-700 mb-2">Action Triggered</h3>
                <p className="text-lg font-medium text-teal-900">{currentCommand.action}</p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Stats & History */}
          <div className="flex flex-col gap-6">
            
            {/* Confidence Score Indicator */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-4">STS Confidence Score</h3>
              <div className="relative w-32 h-32 flex items-center justify-center rounded-full border-8 border-slate-100">
                <svg className="absolute top-0 left-0 w-full h-full -rotate-90">
                  <circle 
                    cx="64" cy="64" r="56" 
                    fill="none" 
                    stroke="#14b8a6" // teal-500
                    strokeWidth="8"
                    strokeDasharray="351.8" // 2 * pi * 56
                    strokeDashoffset={351.8 - (351.8 * confidence) / 100}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="text-3xl font-bold text-slate-700">
                  {isListening ? Math.round(confidence) : 0}<span className="text-lg text-slate-400">%</span>
                </div>
              </div>
            </div>

            {/* Command History List */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex-1">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-4 border-b border-slate-100 pb-2">Command History</h3>
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="text-sm bg-slate-50 p-3 rounded-lg border border-slate-100 animate-fade-in">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-slate-500 text-xs">{item.time}</span>
                      <span className="text-teal-600 text-xs font-mono bg-teal-100 px-1.5 py-0.5 rounded">{item.conf}%</span>
                    </div>
                    <p className="font-medium text-slate-800 mb-1">"{item.text}"</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <span className="text-slate-300">↳</span> {item.action}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}