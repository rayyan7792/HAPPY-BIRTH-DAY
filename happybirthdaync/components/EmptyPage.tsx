import React from 'react';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';

interface EmptyPageProps {
  onOpenPortal: () => void;
}

const EmptyPage: React.FC<EmptyPageProps> = ({ onOpenPortal }) => {
  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black z-0"></div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
         <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-purple-500 rounded-full animate-ping opacity-75"></div>
         <div className="absolute bottom-1/3 right-1/4 w-1 h-1 bg-blue-400 rounded-full animate-pulse"></div>
         <div className="absolute top-1/2 right-10 w-3 h-3 bg-pink-500/20 rounded-full animate-bounce delay-700"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-[0_0_60px_rgba(139,92,246,0.15)] transform transition-all hover:scale-[1.01]">
            
            {/* Icon */}
            <div className="w-24 h-24 mx-auto mb-8 relative">
               <div className="absolute inset-0 bg-purple-500/20 rounded-full animate-pulse blur-xl"></div>
               <div className="relative w-full h-full bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg border border-white/20">
                  <Gift className="w-10 h-10 text-white" />
               </div>
               <div className="absolute -top-2 -right-2 bg-yellow-400 text-black text-[10px] font-bold px-2 py-1 rounded-full shadow-lg animate-bounce">
                 NEW
               </div>
            </div>

            {/* Title */}
            <h1 className="text-center text-3xl font-bold text-white mb-2 tracking-tight">
              SURPRISE GIFT
            </h1>
            <p className="text-center text-purple-300 text-sm mb-8 font-medium tracking-widest uppercase opacity-80">
              FOR NIMRA CHACHI
            </p>

            {/* The Message */}
            <div className="bg-black/40 rounded-xl p-6 mb-8 border border-white/5 relative group">
                <Sparkles className="w-4 h-4 text-yellow-300 absolute top-3 left-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                <p className="text-center text-lg md:text-xl text-slate-200 font-medium leading-relaxed font-sans">
                  "ASSIMENT MAKER GIFT HA CHECK KRLEN THEEK HA PHR MILEGA"
                </p>
                <Sparkles className="w-4 h-4 text-yellow-300 absolute bottom-3 right-3 opacity-50 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Button */}
            <button
              onClick={onOpenPortal}
              className="w-full py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 bg-[length:200%_auto] hover:bg-right transition-all duration-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-900/50 flex items-center justify-center gap-3 active:scale-95 group"
            >
              <span>CHECK GIFT</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <p className="text-center text-slate-500 text-xs mt-6">
              Tap above to launch application
            </p>
        </div>
      </div>
    </div>
  );
};

export default EmptyPage;