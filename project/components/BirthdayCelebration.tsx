import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import CandleBlow from './CandleBlow';
import { generateBirthdayMission } from '../services/gemini';
import { Star, Gift, PackageOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BirthdayCelebrationProps {
  onOpenGift: () => void;
}

const BirthdayCelebration: React.FC<BirthdayCelebrationProps> = ({ onOpenGift }) => {
  const [missionText, setMissionText] = useState("LOADING SPECIAL MESSAGE...");
  const [showGift, setShowGift] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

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
  }, []);

  const handleBlowout = () => {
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

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8 overflow-y-auto font-sans relative overflow-hidden">
      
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

      <div className={`max-w-4xl mx-auto space-y-12 pb-20 transition-opacity duration-1000 ${isOpening ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* Header */}
        <header className="text-center space-y-4 pt-10">
          <div className="inline-block p-2 px-4 border border-green-500 rounded-full bg-green-900/30 text-green-400 text-sm tracking-widest mb-4 font-mono">
            VIP ACCESS // VERIFIED
          </div>
          <h1 className="text-5xl md:text-7xl font-fancy text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            Happy Birthday, Nimra Chachi!
          </h1>
        </header>

        {/* AI Birthday Message */}
        <section className="bg-black/50 border-l-4 border-green-500 p-6 rounded-r-lg shadow-lg transform hover:scale-[1.02] transition-transform">
          <div className="flex items-start gap-4">
             <div className="p-3 bg-green-900/20 rounded-full">
                <Star className="text-green-400" />
             </div>
             <div>
               <h3 className="font-cyber text-xl text-green-400 mb-2">SPECIAL MESSAGE</h3>
               <p className="font-mono text-gray-300 leading-relaxed text-lg">
                 {missionText}
               </p>
             </div>
          </div>
        </section>

        {/* Interactive Cake & Gift */}
        <section className="flex flex-col items-center justify-center min-h-[300px]">
          {!showGift ? (
            <CandleBlow onBlowout={handleBlowout} />
          ) : (
            <div className="text-center relative">
              <p className="text-green-400 font-mono mb-6 tracking-widest animate-pulse">SURPRISE UNLOCKED</p>
              
              <motion.button
                initial={{ scale: 0, rotate: -180 }}
                animate={isOpening ? { 
                  scale: [1, 1.1, 50], 
                  rotate: [0, -5, 5, -5, 0],
                  opacity: [1, 1, 0]
                } : { 
                  scale: 1, 
                  rotate: 0 
                }}
                transition={isOpening ? { duration: 1.5, ease: "easeInOut" } : { type: "spring" }}
                whileHover={!isOpening ? { scale: 1.05 } : {}}
                whileTap={!isOpening ? { scale: 0.95 } : {}}
                onClick={handleOpenGift}
                className="group relative w-64 h-64 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-[0_0_50px_rgba(124,58,237,0.5)] cursor-pointer z-10"
              >
                {/* Ribbons */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-8 h-full bg-pink-500 shadow-lg"></div>
                  <div className="h-8 w-full bg-pink-500 shadow-lg absolute"></div>
                </div>
                
                {/* Lid Shadow effect when opening could go here, but we just zoom the whole box */}
                
                <Gift className="w-32 h-32 text-white z-10 drop-shadow-lg" />
                
                {!isOpening && (
                  <div className="absolute -bottom-12 text-white font-fancy text-2xl w-full animate-bounce">
                    Tap to Open Gift
                  </div>
                )}
              </motion.button>
              
              {/* Sparkles behind */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none">
                 <div className="absolute top-0 right-0 animate-ping text-yellow-300">✨</div>
                 <div className="absolute bottom-10 left-10 animate-pulse text-yellow-300 text-2xl">✨</div>
                 <div className="absolute top-10 -left-10 animate-bounce text-pink-300 text-xl">✨</div>
              </div>
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default BirthdayCelebration;