import React, { useState, useEffect } from 'react';
import { Unlock, PartyPopper } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoginGateProps {
  onAccessGranted: () => void;
}

const LoginGate: React.FC<LoginGateProps> = ({ onAccessGranted }) => {
  const [status, setStatus] = useState<'idle' | 'popping' | 'granted'>('idle');

  // --- SOUND EFFECTS ---
  const playPopSound = () => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Sharp snap (Pop)
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  const playSuccessSound = () => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Magical Arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C E G C
    let time = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.2, time + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
      
      osc.start(time);
      osc.stop(time + 0.5);
      
      time += 0.1;
    });
  };

  const handleBalloonPop = () => {
    if (status !== 'idle') return;
    setStatus('popping');
    playPopSound();

    // Sequence: Needle moves in (0.3s) -> Pop -> Access Granted
    setTimeout(() => {
      setStatus('granted');
      playSuccessSound();
      setTimeout(() => {
        onAccessGranted();
      }, 2500); // Slightly longer delay to read "Congrats"
    }, 300);
  };

  // Background balloons configuration
  const bgBalloons = [
    { color: 'text-red-500', left: '10%', delay: 0, scale: 1 },
    { color: 'text-blue-500', left: '25%', delay: 2, scale: 0.8 },
    { color: 'text-green-500', left: '40%', delay: 4, scale: 1.2 },
    { color: 'text-yellow-500', left: '60%', delay: 1, scale: 0.9 },
    { color: 'text-purple-500', left: '80%', delay: 3, scale: 1.1 },
    { color: 'text-pink-500', left: '15%', delay: 5, scale: 0.7 },
    { color: 'text-orange-500', left: '70%', delay: 6, scale: 1 },
  ];

  return (
    <div className="min-h-[100dvh] bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-mono">
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none"
           style={{
             backgroundImage: `linear-gradient(rgba(0, 255, 0, 0.1) 1px, transparent 1px),
             linear-gradient(90deg, rgba(0, 255, 0, 0.1) 1px, transparent 1px)`,
             backgroundSize: '30px 30px'
           }}>
      </div>

      {/* Background Floating Balloons */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-30">
        {bgBalloons.map((balloon, index) => (
          <motion.div
            key={index}
            initial={{ y: '110vh', opacity: 0.4 }}
            animate={{ y: '-20vh' }}
            transition={{ 
              duration: 15, 
              repeat: Infinity, 
              delay: balloon.delay,
              ease: "linear"
            }}
            className={`absolute text-6xl ${balloon.color} drop-shadow-lg`}
            style={{ left: balloon.left, scale: balloon.scale }}
          >
            🎈
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {status !== 'granted' ? (
          <motion.div 
            key="balloon-interaction"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2, opacity: 0, filter: 'blur(10px)' }}
            className="w-full max-w-sm relative z-10 flex flex-col items-center justify-center flex-1"
          >
            
            <div className="relative h-80 w-64 flex items-center justify-center cursor-pointer group" onClick={handleBalloonPop}>
              
              {/* THE NEEDLE */}
              <motion.div 
                className="absolute right-0 top-0 z-20 pointer-events-none drop-shadow-xl"
                initial={{ x: 100, y: -100, opacity: 0 }}
                animate={status === 'popping' ? { x: -40, y: 60, opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeIn" }}
              >
                <div className="text-7xl rotate-[225deg] filter drop-shadow-lg">📍</div>
              </motion.div>

              {/* THE MAIN BALLOON */}
              <AnimatePresence>
                {status !== 'popping' && (
                   <motion.div
                     initial={{ scale: 1 }}
                     animate={{ 
                       y: [0, -15, 0], 
                       scale: [1, 1.02, 1] 
                     }}
                     exit={{ scale: 1.5, opacity: 0 }} // POP effect
                     transition={{ 
                       y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                       scale: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                       exit: { duration: 0.05 }
                     }}
                     whileHover={{ scale: 1.05 }}
                     className="relative"
                   >
                     {/* Balloon Body - Realistic 3D Look */}
                     <div 
                        className="w-56 h-64 rounded-[100%_100%_100%_100%] relative flex items-center justify-center"
                        style={{
                            background: 'radial-gradient(circle at 30% 30%, #ef4444, #991b1b)',
                            boxShadow: 'inset -10px -10px 30px rgba(0,0,0,0.5), 20px 20px 60px rgba(0,0,0,0.4)'
                        }}
                     >
                        {/* High Specular Highlight */}
                        <div className="absolute top-12 left-12 w-16 h-24 bg-gradient-to-br from-white/60 to-transparent rounded-[50%] rotate-[-20deg] blur-sm"></div>
                        
                        {/* Secondary Highlight */}
                        <div className="absolute bottom-10 right-10 w-8 h-8 bg-pink-500/30 rounded-full blur-md"></div>

                        <div className="text-center z-10 opacity-90 transform -rotate-6">
                            <span className="text-white/90 font-bold text-2xl tracking-widest font-fancy drop-shadow-lg block">TAP</span>
                            <span className="text-red-900/60 font-bold text-sm tracking-widest uppercase">Me</span>
                        </div>
                     </div>
                     
                     {/* Knot */}
                     <div className="w-6 h-4 bg-red-800 absolute bottom-[-4px] left-1/2 -translate-x-1/2 rounded-full z-0"></div>

                     {/* String */}
                     <div className="w-0.5 h-32 bg-white/40 absolute top-[98%] left-1/2 -translate-x-1/2 origin-top animate-[swing_3s_ease-in-out_infinite]"></div>
                   </motion.div>
                )}
              </AnimatePresence>
              
              {/* POP PARTICLES (Visible only momentarily) */}
              {status === 'popping' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0, x: 0, y: 0 }}
                      animate={{ scale: [1, 0], x: (Math.random() - 0.5) * 400, y: (Math.random() - 0.5) * 400, opacity: [1, 0] }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="absolute w-6 h-6 rounded-full bg-red-500 shadow-lg"
                    />
                  ))}
                </div>
              )}

            </div>

            <p className="mt-12 text-green-400/80 text-xs tracking-[0.3em] font-bold animate-pulse font-cyber">
              {status === 'processing' ? 'SYSTEM UNLOCKING...' : 'SECURITY BALLOON DETECTED'}
            </p>

          </motion.div>
        ) : (
          <motion.div
            key="success-screen"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center z-20 flex flex-col items-center justify-center flex-1"
          >
             <motion.div 
               initial={{ rotateY: 90 }}
               animate={{ rotateY: 0 }}
               transition={{ duration: 0.5 }}
               className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(250,204,21,0.6)] mb-8"
             >
                <PartyPopper className="w-10 h-10 text-white" />
             </motion.div>
             
             <div className="overflow-hidden mb-2">
                <motion.div
                  initial={{ y: 50 }}
                  animate={{ y: 0 }}
                  className="text-3xl md:text-5xl text-white font-bold tracking-tighter drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] font-sans uppercase"
                >
                  CONGRATULATIONS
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