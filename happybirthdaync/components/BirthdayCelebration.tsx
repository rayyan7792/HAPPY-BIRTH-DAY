import React, { useEffect, useState, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import CandleBlow from './CandleBlow';
import { generateBirthdayMission } from '../services/gemini';
import { Gift, Heart, PartyPopper, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BirthdayCelebrationProps {
  onOpenGift: () => void;
}

// Scroll Reveal Component
const ScrollSection = ({ children, delay = 0 }: { children?: React.ReactNode, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.8, delay, ease: "easeOut" }}
    className="mb-16 md:mb-24 w-full"
  >
    {children}
  </motion.div>
);

// --- SOUND UTILS ---
const playPopSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Realistic pop sound (sharp frequency drop)
    osc.frequency.setValueAtTime(500, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {
    // Ignore audio errors
  }
};

const BirthdayCelebration: React.FC<BirthdayCelebrationProps> = ({ onOpenGift }) => {
  const [missionText, setMissionText] = useState("LOADING SPECIAL MESSAGE...");
  const [showGift, setShowGift] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // Balloon State (25 balloons)
  const [balloons, setBalloons] = useState<{id: number, color: string, popped: boolean}[]>([]);

  const playHappyBirthdaySynth = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      // Reuse context or create new one if closed
      let ctx = audioContextRef.current;
      if (!ctx || ctx.state === 'closed') {
         ctx = new AudioContext();
         audioContextRef.current = ctx;
      }

      const notes = [
        { f: 261.63, d: 0.25 }, // Happy
        { f: 261.63, d: 0.25 }, // Birth
        { f: 293.66, d: 0.5 },  // Day
        { f: 261.63, d: 0.5 },  // To
        { f: 349.23, d: 0.5 },  // You
        { f: 329.63, d: 1.0 },  // ...
        
        { f: 261.63, d: 0.25 }, // Happy
        { f: 261.63, d: 0.25 }, // Birth
        { f: 293.66, d: 0.5 },  // Day
        { f: 261.63, d: 0.5 },  // To
        { f: 392.00, d: 0.5 },  // You
        { f: 349.23, d: 1.0 },  // ...
      ];

      let time = ctx.currentTime;
      notes.forEach((note) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        // Use Triangle wave for a more flute-like happy sound
        osc.type = 'triangle';
        osc.frequency.value = note.f;
        
        gain.gain.setValueAtTime(0.1, time); // Lower volume slightly for background
        gain.gain.exponentialRampToValueAtTime(0.01, time + note.d - 0.05);
        
        osc.start(time);
        osc.stop(time + note.d);
        
        time += note.d;
      });

    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    // Initial confetti burst
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#0f0', '#ff00ff', '#00ffff']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#0f0', '#ff00ff', '#00ffff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();

    // Fetch AI Message
    generateBirthdayMission().then(setMissionText);

    // Initialize Balloons
    const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500'];
    const newBalloons = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      color: colors[Math.floor(Math.random() * colors.length)],
      popped: false
    }));
    setBalloons(newBalloons);

    // Start Music Loop
    playHappyBirthdaySynth(); // Play immediately
    intervalRef.current = setInterval(() => {
        playHappyBirthdaySynth(); // Loop every 6 seconds approx (song length)
    }, 6500);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };

  }, [playHappyBirthdaySynth]);

  const handleBlowout = () => {
    // STOP MUSIC IMMEDIATELY
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.6 },
      scalar: 1.2
    });
    setTimeout(() => {
      setShowGift(true);
    }, 1000);
  };

  const handleOpenGift = () => {
    setIsOpening(true);
    // Sequence: Shake -> Expand -> Callback
    setTimeout(() => {
      onOpenGift();
    }, 2000);
  };

  const popBalloon = (id: number, e: React.MouseEvent) => {
    playPopSound();
    
    // Mini confetti at click position
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { x, y },
      colors: ['#ffffff', '#ffff00'],
      zIndex: 100
    });

    setBalloons(prev => prev.map(b => b.id === id ? { ...b, popped: true } : b));
  };

  return (
    <div className="min-h-[100dvh] bg-gray-900 text-white overflow-y-auto font-sans relative overflow-x-hidden">
      
      {/* Background Particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
          {[...Array(20)].map((_, i) => (
             <motion.div
               key={i}
               initial={{ opacity: 0, y: Math.random() * 1000, x: Math.random() * window.innerWidth }}
               animate={{ opacity: [0, 0.5, 0], y: -100 }}
               transition={{ duration: Math.random() * 10 + 10, repeat: Infinity, delay: Math.random() * 5 }}
               className="absolute w-1 h-1 bg-white rounded-full"
             />
          ))}
      </div>

      {/* White Overlay Transition */}
      <AnimatePresence>
        {isOpening && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1 }}
            className="fixed inset-0 bg-white z-50 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <div className={`relative z-10 w-full max-w-4xl mx-auto px-4 md:px-8 pb-20 transition-opacity duration-1000 ${isOpening ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* HERO SECTION */}
        <header className="text-center space-y-4 pt-16 md:pt-20 min-h-[50vh] flex flex-col items-center justify-center">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 font-fancy drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]"
          >
            Happy Birthday!
          </motion.h1>
          
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto font-light leading-relaxed"
          >
            Today isn't just a day; it's a celebration of <span className="text-pink-400 font-semibold">YOU</span>.
          </motion.p>
        </header>

        {/* SPECIAL MESSAGE */}
        <ScrollSection delay={0.2}>
          <div className="text-center mb-6">
             <h3 className="text-sm font-bold text-gray-500 tracking-[0.3em] uppercase">SPECIAL MESSAGE</h3>
          </div>
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-pink-500 to-purple-500"></div>
            <p className="text-lg text-gray-200 leading-relaxed font-mono">
              {missionText}
            </p>
          </div>
        </ScrollSection>

        {/* WARMEST WISHES CARD (Restored) */}
        <ScrollSection delay={0.3}>
          <div className="w-full max-w-lg mx-auto">
             <div className="bg-gradient-to-r from-slate-800 to-slate-900 border border-pink-500/20 rounded-2xl p-5 flex items-center gap-4 shadow-lg transform hover:scale-105 transition-transform duration-300">
                <div className="p-3 bg-pink-500/20 rounded-full shrink-0">
                   <Heart className="w-6 h-6 text-pink-400" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white mb-1 font-fancy tracking-wide">Warmest Wishes</h2>
                  <p className="text-pink-200/80 text-sm font-sans">
                    May all your wishes come true.
                  </p>
                </div>
                <Sparkles className="text-yellow-400 w-5 h-5 opacity-70 animate-pulse" />
             </div>
          </div>
        </ScrollSection>

        {/* INTERACTIVE CAKE REPLACED BY GIFT */}
        <ScrollSection>
          <div className="flex flex-col items-center">
            <AnimatePresence mode="wait">
                {!showGift ? (
                    <motion.div 
                        key="cake"
                        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.5 } }}
                        className="w-full flex justify-center"
                    >
                        <CandleBlow onBlowout={handleBlowout} />
                    </motion.div>
                ) : (
                    <motion.div
                        key="gift"
                        initial={{ scale: 0, rotate: -10, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="mt-8 cursor-pointer relative group p-8"
                        onClick={handleOpenGift}
                    >
                      <div className="absolute inset-0 bg-yellow-400 blur-xl opacity-20 group-hover:opacity-40 transition-opacity animate-pulse"></div>
                      <Gift size={150} className="text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)] relative z-10" />
                      <p className="text-center mt-6 text-yellow-200 font-bold tracking-widest animate-bounce text-xl">
                        OPEN YOUR GIFT
                      </p>
                    </motion.div>
                )}
            </AnimatePresence>
          </div>
        </ScrollSection>

        {/* SURPRISE CARDS */}
        <ScrollSection>
          <div className="text-center mb-8">
             <h3 className="text-sm font-bold text-gray-500 tracking-[0.3em] uppercase mb-2">MORE SURPRISES</h3>
          </div>
          
          <div className="w-full max-w-2xl mx-auto">
            
            {/* BALLOON POPPING GAME */}
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-white/5 hover:border-blue-500/50 transition-all group flex flex-col items-center w-full relative overflow-hidden">
                <div className="flex items-center gap-2 mb-4">
                  <PartyPopper className="text-blue-400" />
                  <h3 className="text-xl font-bold text-white">Balloon Party</h3>
                </div>
                
                <div className="flex flex-wrap justify-center gap-3 mb-6 min-h-[200px]">
                   {balloons.map((b) => (
                      !b.popped && (
                        <motion.div
                          key={b.id}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className={`w-10 h-12 ${b.color} rounded-[50%] cursor-pointer shadow-md relative`}
                          onClick={(e) => popBalloon(b.id, e)}
                        >
                           <div className="w-1 h-3 bg-white/20 absolute bottom-[-3px] left-1/2 -translate-x-1/2 skew-x-12"></div>
                        </motion.div>
                      )
                   ))}
                   
                   {/* SUCCESS REVEAL */}
                   <AnimatePresence>
                     {balloons.every(b => b.popped) && (
                       <motion.div 
                         initial={{ scale: 0.5, opacity: 0, y: 20 }}
                         animate={{ scale: 1, opacity: 1, y: 0 }}
                         transition={{ duration: 0.8, type: "spring", bounce: 0.5 }}
                         className="flex flex-col items-center justify-center py-8 absolute inset-0 bg-slate-800/90 rounded-2xl z-20"
                       >
                          <motion.div
                             animate={{ rotate: [0, 10, -10, 0] }}
                             transition={{ repeat: Infinity, duration: 2 }}
                             className="text-6xl mb-4"
                          >
                            🥂
                          </motion.div>
                          <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-red-400 font-fancy drop-shadow-lg mb-2 text-center">
                            Cheers to 25 Years!
                          </h2>
                          <p className="text-blue-200 font-mono text-sm tracking-widest uppercase">
                            Let the adventure begin
                          </p>
                       </motion.div>
                     )}
                   </AnimatePresence>
                </div>
            </div>

          </div>
        </ScrollSection>

        <footer className="mt-24 text-center">
           <p className="text-[10px] text-gray-600 tracking-widest font-mono">
             MADE WITH <Heart size={8} className="inline text-red-500 mx-1" /> BY RAYYAN
           </p>
        </footer>

      </div>
    </div>
  );
};

export default BirthdayCelebration;