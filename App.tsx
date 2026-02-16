
import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import { Metrics } from './types';
import { getStoredMetrics } from './services/adaptiveEngine';

const App: React.FC = () => {
  const [metrics, setMetrics] = useState<Metrics>(getStoredMetrics());

  useEffect(() => {
    setMetrics(getStoredMetrics());
  }, []);

  return (
    <div className="min-h-screen bg-black text-gray-300 py-6 px-4 md:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-8">
        
        {/* Minimalist Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-cyan-900/30 border border-cyan-500/50 flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
            Priva<span className="text-cyan-500">Safe</span>
          </h1>
          <p className="text-xs font-bold text-cyan-700 uppercase tracking-[0.3em]">
            Adaptive Neural Privacy Interface
          </p>
        </div>

        {/* Chat Interface - Centered & Prominent */}
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
          <div className="relative">
            <ChatInterface metrics={metrics} onUpdateMetrics={setMetrics} />
          </div>
        </div>

        {/* Minimalist Status Bar */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900/50 border border-gray-800 p-3 rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">State</span>
            <span className="text-xs text-cyan-400 font-medium flex items-center">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full mr-2 animate-pulse"></span>
              Encrypted
            </span>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 p-3 rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Signals</span>
            <span className="text-xs text-white font-medium">{metrics.totalInteractions} processed</span>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 p-3 rounded-xl flex flex-col items-center justify-center">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Log</span>
            <span className="text-xs text-red-500/80 font-medium">Zero-Storage</span>
          </div>
        </div>

        <footer className="pt-8 text-center">
          <p className="text-[9px] text-gray-600 uppercase tracking-[0.4em] font-medium">
            AI improvements derived from anonymous error thresholds
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
