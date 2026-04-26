import React, { useState, useEffect, useRef } from 'react';

const VoiceInterface = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  
  // Using useRef to persist the recognition object
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        setTranscript(command);
        handleCommand(command);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const handleCommand = (cmd) => {
    let reply = "";

    if (cmd.includes('time')) {
      reply = `It is currently ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (cmd.includes('date')) {
      reply = `Today is ${new Date().toDateString()}`;
    } else if (cmd.includes('light mode')) {
      document.documentElement.classList.remove('dark');
      reply = "Switching to light mode";
    } else if (cmd.includes('dark mode')) {
      document.documentElement.classList.add('dark');
      reply = "Switching to dark mode";
    } else {
      reply = "I'm not sure how to help with that yet.";
    }

    setResponse(reply);
    speak(reply);
  };

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setResponse('');
      setTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-500">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Voice Assistant</h1>

        {/* Microphone Button */}
        <button
          onClick={toggleListening}
          className={`relative p-6 rounded-full transition-all duration-300 ${
            isListening 
            ? 'bg-red-500 scale-110 shadow-[0_0_20px_rgba(239,68,68,0.6)]' 
            : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {/* Pulsing Animation for listening state */}
          {isListening && (
            <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75"></span>
          )}
          <svg className="w-8 h-8 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </button>

        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          {isListening ? "Listening..." : "Click to speak"}
        </p>

        {/* Display Area */}
        <div className="mt-8 space-y-4">
          {transcript && (
            <div className="text-left">
              <span className="text-xs font-semibold uppercase text-gray-400">You said</span>
              <p className="text-lg text-gray-700 dark:text-gray-200 italic">"{transcript}"</p>
            </div>
          )}
          
          {response && (
            <div className="text-left bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
              <span className="text-xs font-semibold uppercase text-blue-500">Assistant</span>
              <p className="text-lg text-blue-900 dark:text-blue-100">{response}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceInterface;