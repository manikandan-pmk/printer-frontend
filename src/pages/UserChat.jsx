import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function UserChat() {
  const [message, setMessage] = useState("");
  const [chatList, setChatList] = useState([]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom whenever chatList or loading changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatList, loading]);

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = async (textOverride) => {
    const userMessage = textOverride || message.trim();
    if (!userMessage || loading) return;

    setMessage("");
    const timestamp = new Date().toISOString();

    setChatList((prev) => [
      ...prev,
      { type: "user", text: userMessage, timestamp },
    ]);
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const res = await axios.post(
        "http://localhost:8000/chat",
        {
          user_id: 1,
          message: userMessage,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const aiTimestamp = new Date().toISOString();
      setChatList((prev) => [
        ...prev,
        {
          type: "ai",
          text: res.data?.response || "No response",
          timestamp: aiTimestamp,
        },
      ]);
    } catch (err) {
      console.error(err);
      const errorTimestamp = new Date().toISOString();
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Network error. Please try again.";

      setChatList((prev) => [
        ...prev,
        {
          type: "error",
          text: errorMessage,
          timestamp: errorTimestamp,
          originalMessage: userMessage,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const retryMessage = (originalMessage) => {
    if (loading) return;
    sendMessage(originalMessage);
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 font-sans antialiased">
      {/* Subtle grid pattern overlay */}
      <div 
  className="fixed inset-0 opacity-10 pointer-events-none"
  style={{
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='30' height='30' viewBox='0 0 30 30' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0 L30 0 M0 30 L30 30 M0 0 L0 30 M30 0 L30 30' stroke='%23333' stroke-width='0.5' fill='none' /%3E%3C/svg%3E")`
  }}
/>
      <header className="relative z-10 border-b border-white/10 bg-neutral-900/50 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <rect x="4" y="6" width="16" height="12" rx="1" strokeWidth="1.8" />
                <path d="M8 6 L8 4 M16 6 L16 4" strokeWidth="1.8" />
                <path d="M12 12 L12 18" strokeWidth="1.8" />
                <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-white">
                3D Printer Agent
              </h1>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-neutral-400">Operational</span>
              </div>
            </div>
          </div>
          <div className="text-xs font-mono text-neutral-500 bg-neutral-800/50 px-3 py-1.5 rounded-full border border-white/5">
            v2.0 • Ready
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <main className="flex-1 overflow-y-auto scroll-smooth">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
          {/* Empty State */}
          {chatList.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-5">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-900 border border-white/10 flex items-center justify-center shadow-xl">
                <svg
                  className="w-12 h-12 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <rect x="4" y="6" width="16" height="12" rx="1.5" strokeWidth="1.5" />
                  <path d="M8 6 L8 3 M16 6 L16 3" strokeWidth="1.5" />
                  <path d="M12 12 L12 17" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
                </svg>
              </div>
              <div className="max-w-md space-y-2">
                <h2 className="text-2xl font-medium text-white tracking-tight">
                  Start a new print session
                </h2>
                <p className="text-neutral-400 text-sm">
                  Describe your 3D printing project or ask for technical guidance.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  onClick={() => sendMessage("Suggest a model for a 3D printed vase")}
                  className="px-4 py-2 bg-neutral-800/80 hover:bg-neutral-700/80 border border-white/10 rounded-full text-sm text-neutral-200 transition-all duration-200 backdrop-blur-sm shadow-sm"
                >
                  Suggest vase model
                </button>
                <button
                  onClick={() => sendMessage("How to calibrate my extruder?")}
                  className="px-4 py-2 bg-neutral-800/80 hover:bg-neutral-700/80 border border-white/10 rounded-full text-sm text-neutral-200 transition-all duration-200 backdrop-blur-sm shadow-sm"
                >
                  Calibrate extruder
                </button>
                <button
                  onClick={() => sendMessage("Best PLA settings for detail")}
                  className="px-4 py-2 bg-neutral-800/80 hover:bg-neutral-700/80 border border-white/10 rounded-full text-sm text-neutral-200 transition-all duration-200 backdrop-blur-sm shadow-sm"
                >
                  PLA settings
                </button>
              </div>
            </div>
          )}

          {/* Message List */}
          {chatList.map((chat, index) => (
            <div
              key={index}
              className={`flex w-full ${
                chat.type === "user" ? "justify-end" : "justify-start"
              } animate-fade-in`}
            >
              <div className="max-w-[85%] md:max-w-[75%] flex flex-col gap-1">
                {/* Avatar + Message Row */}
                <div
                  className={`flex items-start gap-2 ${
                    chat.type === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${
                      chat.type === "user"
                        ? "bg-gradient-to-br from-neutral-700 to-neutral-800 text-neutral-300 border border-white/10"
                        : chat.type === "error"
                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                        : "bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-400 border border-white/10"
                    }`}
                  >
                    {chat.type === "user" ? (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    ) : chat.type === "error" ? (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="4" y="6" width="16" height="12" rx="1" strokeWidth="1.5" />
                        <path d="M8 6 L8 3 M16 6 L16 3" strokeWidth="1.5" />
                        <circle cx="12" cy="12" r="2" strokeWidth="1.5" />
                      </svg>
                    )}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`px-4 py-3 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${
                      chat.type === "user"
                        ? "bg-gradient-to-br from-neutral-800 to-neutral-900 text-white border border-white/10 rounded-tr-none"
                        : chat.type === "error"
                        ? "bg-red-950/40 text-red-300 border border-red-500/20 rounded-tl-none"
                        : "bg-neutral-800/60 text-neutral-200 border border-white/5 rounded-tl-none backdrop-blur-sm"
                    }`}
                  >
                    {chat.type === "ai" ? (
                      <div className="prose prose-invert prose-sm max-w-none prose-headings:text-blue-400 prose-a:text-blue-400 prose-code:text-blue-300 prose-pre:bg-neutral-900/80">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {chat.text}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap break-words">{chat.text}</p>
                    )}
                  </div>
                </div>

                {/* Timestamp & Retry */}
                <div
                  className={`flex items-center gap-2 text-xs text-neutral-500 ${
                    chat.type === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <span>{chat.timestamp && formatTime(chat.timestamp)}</span>
                  {chat.type === "error" && (
                    <button
                      onClick={() => retryMessage(chat.originalMessage)}
                      disabled={loading}
                      className="text-blue-400 hover:text-blue-300 transition disabled:opacity-50 flex items-center gap-1"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex w-full justify-start animate-fade-in">
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-400 border border-white/10 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="4" y="6" width="16" height="12" rx="1" strokeWidth="1.5" />
                  </svg>
                </div>
                <div className="bg-neutral-800/60 backdrop-blur-sm border border-white/5 rounded-2xl rounded-tl-none px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="text-xs text-neutral-400 font-mono">Processing</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="relative border-t border-white/10 bg-neutral-900/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex gap-3 items-center">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                className="w-full bg-neutral-800/80 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all disabled:opacity-50 font-sans text-sm"
                placeholder="Ask about 3D printing, settings, or models..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
            </div>
            <button
              onClick={() => sendMessage()}
              disabled={!message.trim() || loading}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl px-5 py-3 hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center gap-2 font-medium text-sm"
            >
              <span>Send</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="text-center text-xs text-neutral-500 mt-2">
            Shift + Enter for new line • Enter to send
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.5);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.8);
        }
      `}</style>
    </div>
  );
}