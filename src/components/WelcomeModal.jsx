// src/components/WelcomeModal.jsx
import { useState, useEffect } from 'react';
import { Shield, Cpu, Zap, ArrowRight, X } from 'lucide-react';

export default function WelcomeModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if the user has visited before
    const hasVisited = localStorage.getItem('forge-welcomed');
    if (!hasVisited) {
      // Small delay so the app loads beautifully in the background first
      const timer = setTimeout(() => setIsOpen(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    // Save to local storage so they never see this again
    localStorage.setItem('forge-welcomed', 'true');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animation-fade-in">
      {/* Dark blur overlay */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" 
        onClick={handleClose}
      ></div>

      {/* The Modal */}
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col transform transition-all scale-in">
        
        {/* Header Graphic */}
        <div className="relative h-32 bg-gradient-to-br from-blue-600 via-fuchsia-600 to-emerald-600 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay"></div>
          <Zap className="w-16 h-16 text-white drop-shadow-2xl animate-pulse" />
          <button onClick={handleClose} className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full backdrop-blur-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 md:p-10 text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
            Welcome to Utility Forge by eyrae.
          </h2>
          <p className="text-slate-400 text-lg max-w-lg mx-auto mb-10 leading-relaxed">
            You've just unlocked 30+ premium tools. Unlike other websites, this platform was engineered with a strict <strong>Local-First Architecture.</strong>
          </p>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 text-left">
            <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
              <Shield className="w-8 h-8 text-emerald-400 mb-3" />
              <h3 className="font-bold text-white text-lg mb-1">Total Privacy</h3>
              <p className="text-sm text-slate-400">Zero servers. Zero cloud databases. Your files never leave your device.</p>
            </div>
            <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
              <Cpu className="w-8 h-8 text-blue-400 mb-3" />
              <h3 className="font-bold text-white text-lg mb-1">Uncapped Power</h3>
              <p className="text-sm text-slate-400">All AI, compression, and mathematical processing runs securely in your browser's RAM.</p>
            </div>
          </div>

          <button 
            onClick={handleClose}
            className="group w-full md:w-auto inline-flex items-center justify-center gap-3 bg-white text-slate-900 font-black px-10 py-4 rounded-xl text-lg hover:bg-slate-200 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          >
            Acknowledge & Enter 
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}