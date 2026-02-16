
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Message, ErrorType, Metrics } from '../types';
import { fetchAIResponse } from '../services/geminiService';
import { updateMetrics } from '../services/adaptiveEngine';

interface ChatInterfaceProps {
  metrics: Metrics;
  onUpdateMetrics: (newMetrics: Metrics) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ metrics, onUpdateMetrics }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Identify the most recent assistant message to limit feedback visibility
  const lastAssistantId = useMemo(() => {
    const assistantMessages = messages.filter(m => m.role === 'assistant');
    return assistantMessages.length > 0 ? assistantMessages[assistantMessages.length - 1].id : null;
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const responseContent = await fetchAIResponse(input, metrics);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: responseContent,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsTyping(false);
  };

  const handleFeedback = (messageId: string, helpful: boolean, errorType: ErrorType = ErrorType.NONE) => {
    const newMetrics = updateMetrics(metrics, helpful, errorType);
    onUpdateMetrics(newMetrics);

    setMessages(prev => prev.map(msg =>
      msg.id === messageId ? { ...msg, feedback: { helpful, errorType } } : msg
    ));
  };

  return (
    <div className="flex flex-col h-[600px] bg-neutral-950 rounded-2xl shadow-2xl overflow-hidden border border-white/5">
      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth bg-[#0a0a0a]">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-700 space-y-4">
            <div className="w-16 h-16 border-2 border-dashed border-gray-800 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 003 11c0-5.523 4.477-10 10-10s10 4.477 10 10a9.965 9.965 0 01-1.508 5.485M5.11 5.11l13.78 13.78" />
              </svg>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Anonymous Stream Ready</p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`rounded-2xl px-5 py-3 transition-all duration-300 ${msg.role === 'user'
                ? 'bg-cyan-900/20 text-cyan-100 border border-cyan-500/30 rounded-br-none shadow-[0_0_20px_rgba(6,182,212,0.1)]'
                : 'bg-zinc-900 text-gray-300 border border-zinc-800 rounded-bl-none shadow-lg'
                }`}>
                <p className="text-sm leading-relaxed">{msg.content}</p>
              </div>

              {/* Only show feedback for the MOST RECENT assistant message */}
              {msg.role === 'assistant' && msg.id === lastAssistantId && !msg.feedback && (
                <div className="mt-2 flex items-center space-x-2 animate-in slide-in-from-top-1 duration-300">
                  <button
                    onClick={() => handleFeedback(msg.id, true)}
                    className="group px-3 py-1 bg-zinc-900/50 border border-zinc-800 rounded-lg hover:border-cyan-500/50 transition-all flex items-center space-x-2"
                  >
                    <span className="text-[9px] font-bold text-gray-500 group-hover:text-cyan-400 uppercase tracking-tighter">Accurate</span>
                  </button>
                  <div className="relative group/menu">
                    <button className="px-3 py-1 bg-zinc-900/50 border border-zinc-800 rounded-lg hover:border-red-500/50 transition-all flex items-center space-x-2">
                      <span className="text-[9px] font-bold text-gray-500 group-hover:text-red-400 uppercase tracking-tighter">Improve</span>
                    </button>
                    <div className="absolute left-0 bottom-full mb-2 hidden group-hover/menu:block bg-zinc-900 border border-white/10 shadow-2xl rounded-xl p-2 min-w-[160px] z-20">
                      <p className="text-[9px] font-black text-gray-500 mb-2 uppercase tracking-widest px-1">Correction Type</p>
                      {Object.values(ErrorType).filter(t => t !== ErrorType.NONE).map(type => (
                        <button
                          key={type}
                          onClick={() => handleFeedback(msg.id, false, type)}
                          className="w-full text-left px-2 py-1.5 text-[10px] text-gray-400 hover:bg-white/5 hover:text-cyan-400 rounded-md capitalize transition-colors"
                        >
                          {type.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {msg.feedback && (
                <div className="mt-1 flex items-center space-x-2">
                  <div className={`w-1 h-1 rounded-full ${msg.feedback.helpful ? 'bg-cyan-500' : 'bg-red-500'}`}></div>
                  <span className={`text-[9px] font-bold uppercase tracking-widest opacity-40 ${msg.feedback.helpful ? 'text-cyan-500' : 'text-red-500'}`}>
                    {msg.feedback.helpful ? 'Verified' : `Reported: ${msg.feedback.errorType.replace('_', ' ')}`}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl rounded-bl-none px-4 py-3 flex space-x-1 items-center">
              <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></div>
              <div className="w-1.5 h-1.5 bg-cyan-500/60 rounded-full animate-pulse [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-cyan-500/30 rounded-full animate-pulse [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      {/* Input Field */}
      <form onSubmit={handleSend} className="p-6 bg-zinc-950 border-t border-white/5 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
        <div className="flex space-x-3 bg-zinc-900/50 p-1.5 rounded-2xl border border-white/5 focus-within:border-cyan-500/50 transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Transmit data..."
            className="flex-1 px-4 py-3 bg-transparent text-gray-200 focus:outline-none text-sm placeholder:text-gray-700 placeholder:uppercase placeholder:text-[10px] placeholder:tracking-widest placeholder:font-bold"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="bg-cyan-600 hover:bg-cyan-500 text-black px-5 py-2 rounded-xl disabled:opacity-30 disabled:grayscale transition-all transform active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 12h14M12 5l7 7-7 7"></path></svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
