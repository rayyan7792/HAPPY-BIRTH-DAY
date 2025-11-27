import React, { useState } from 'react';
import { Lock, Unlock, Power, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoginGateProps {
  onAccessGranted: () => void;
}

const LoginGate: React.FC<LoginGateProps> = ({ onAccessGranted }) => {
  const [status, setStatus] = useState<'idle' | 'processing' | 'granted'>('idle');

  const handleTap = () => {
    setStatus('processing');

    // Simulate unlocking process
    setTimeout(() => {
      setStatus('granted');
      setTimeout(() => {
        onAccessGranted();
      }, 2000);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden font-mono">
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none"
           style={{
             backgroundImage: `linear-gradient(rgba(0, 255, 0, 0.1) 1px, transparent 1px),
             linear-gradient(90deg, rgba(0, 255, 0, 0.1) 1px, transparent 1px)`,
             backgroundSize: '30px 30px'
           }}>
      </div>

      <AnimatePresence>
        {status !== 'granted' ? (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0, filter: 'blur(20px)' }}
            className="w-full max-w-sm relative z-10 flex flex-col items-center justify-center flex-1"
          >
            {/* Tap Button */}
            <div className="relative group cursor-pointer" onClick={status === 'idle' ? handleTap : undefined}>
              
              {/* Outer Glow Ring */}
              <div className={`absolute inset-0 rounded-full bg-green-500/20 blur-xl transition-all duration-500 ${status === 'processing' ? 'scale-150 opacity-0' : 'group-hover:scale-125 group-hover:opacity-50'}`}></div>
              
              {/* Rotating Border */}
              <div className={`absolute inset-0 rounded-full border border-green-500/30 w-40 h-40 -m-5 transition-all duration-700
                ${status === 'processing' ? 'scale-110 border-green-400 opacity-0' : 'rotate-0 group-hover:rotate-180'}
              `}></div>

              {/* Main Button */}
              <button 
                className={`w-32 h-32 rounded-full relative flex items-center justify-center transition-all duration-300 overflow-hidden shadow-[0_0_30px_rgba(0,255,0,0.2)]
                  ${status === 'processing' 
                    ? 'bg-green-500 scale-90' 
                    : 'bg-gradient-to-br from-gray-900 to-black border-2 border-green-500/50 hover:border-green-400 hover:scale-105 active:scale-95'}
                `}
              >
                {status === 'processing' ? (
                  <Lock className="w-12 h-12 text-black animate-pulse" />
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <Power className="w-10 h-10 text-green-500 group-hover:text-white transition-colors drop-shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
                  </div>
                )}
                
                {/* Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>

              {/* Status Indicator */}
              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-full text-center">
                {status === 'idle' && (
                  <div className="flex flex-col items-center">
                     <p className="text-green-500/70 text-xs tracking-[0.2em] animate-pulse flex items-center justify-center gap-2">
                       <ChevronRight className="w-3 h-3" /> TAP TO UNLOCK <ChevronRight className="w-3 h-3" />
                     </p>
                  </div>
                )}
                {status === 'processing' && (
                  <p className="text-green-400 text-xs tracking-widest font-bold animate-pulse">AUTHENTICATING...</p>
                )}
              </div>
            </div>

          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center z-20 flex flex-col items-center justify-center flex-1"
          >
             <motion.div 
               initial={{ rotateY: 90 }}
               animate={{ rotateY: 0 }}
               transition={{ duration: 0.5 }}
               className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-[0_0_60px_#22c55e] mb-8"
             >
                <Unlock className="w-10 h-10 text-black" />
             </motion.div>
             
             <div className="overflow-hidden mb-2">
                <motion.div
                  initial={{ y: 50 }}
                  animate={{ y: 0 }}
                  className="text-4xl md:text-6xl text-white font-bold tracking-tighter drop-shadow-[0_0_20px_rgba(0,255,0,0.8)] font-sans"
                >
                  ACCESS GRANTED
                </motion.div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Signature */}
      <div className="absolute bottom-6 left-0 w-full text-center z-30 pointer-events-none">
        <p className="text-[10px] text-green-900/60 font-mono tracking-[0.3em] uppercase">
          SECURE GATE BY RAYYAN
        </p>
      </div>
    </div>
  );
};

export default LoginGate;