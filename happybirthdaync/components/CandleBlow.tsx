import React, { useEffect, useState, useRef } from 'react';
import { Mic, MicOff, Wind, MousePointerClick } from 'lucide-react';

interface CandleBlowProps {
  onBlowout: () => void;
}

const CandleBlow: React.FC<CandleBlowProps> = ({ onBlowout }) => {
  const [listening, setListening] = useState(false);
  const [blown, setBlown] = useState(false);
  const [volume, setVolume] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const BLOW_THRESHOLD = 50; // Sensitivity

  // --- AUDIO EFFECTS ---
  const playWindSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;

      const ctx = new AudioContext();
      // Generate white noise for wind effect
      const bufferSize = ctx.sampleRate * 0.5; // 0.5 seconds
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {
      console.warn("Audio play failed", e);
    }
  };

  const playCheerSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;

      const ctx = new AudioContext();
      // Simulate applause with noise bursts
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.5));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 2);

      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {
      console.warn("Audio play failed", e);
    }
  };

  const startListening = async () => {
    setError(null);
    try {
      // Check for API availability first
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
         throw new Error("Microphone API not supported");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      
      setListening(true);
      checkVolume();
    } catch (err) {
      console.warn("Mic access failed:", err);
      setListening(false);
      // Provide a friendly error message
      setError("Microphone unavailable. Tap the cake to make a wish!");
    }
  };

  const checkVolume = () => {
    if (!analyserRef.current || blown) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const average = sum / dataArray.length;
    setVolume(average);

    if (average > BLOW_THRESHOLD) {
      blowOut();
    } else {
      animationFrameRef.current = requestAnimationFrame(checkVolume);
    }
  };

  const blowOut = () => {
    if (!blown) {
        playWindSound();
        playCheerSound();
    }
    setBlown(true);
    setListening(false);
    onBlowout();
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
       audioContextRef.current.close().catch(e => console.warn(e));
    }
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(e => console.warn(e));
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-8 bg-black/40 rounded-xl backdrop-blur-sm border border-pink-500/30 my-8 w-full max-w-lg mx-auto transform transition-all hover:scale-[1.02]">
      <h3 className="text-xl font-fancy text-pink-300 mb-8 tracking-wider text-center drop-shadow-md">
        {blown ? "✨ WISH GRANTED ✨" : "Make a Wish & Blow!"}
      </h3>
      
      <div className="relative cursor-pointer group mt-12 mb-4" onClick={blowOut}>
        
        {/* Tooltip */}
        {!blown && (
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 bg-white/10 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Click to blow out manually
          </div>
        )}

        {/* --- CAKE DESIGN --- */}
        <div className={`relative transition-transform duration-100 ${listening ? 'animate-[wiggle_1s_ease-in-out_infinite]' : ''}`}>
            {/* Plate */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-72 h-4 bg-gray-200 rounded-[50%] shadow-xl"></div>
            
            {/* Bottom Layer */}
            <div className="relative w-64 h-24 bg-gradient-to-r from-amber-100 via-amber-50 to-amber-100 rounded-lg mx-auto shadow-lg flex items-center justify-center border-b-8 border-amber-200">
               {/* Filling line */}
               <div className="absolute w-full h-1 bg-pink-300 top-1/2 opacity-50"></div>
               <div className="text-pink-400 font-fancy text-2xl z-10 opacity-80">Nimra Chachi</div>
            </div>
            
            {/* Middle Icing (Drips) */}
            <div className="absolute top-24 left-1/2 -translate-x-1/2 w-64 h-6 flex justify-center z-10">
               {[...Array(12)].map((_, i) => (
                  <div key={i} className="w-5 h-5 bg-pink-400 rounded-full -mx-1 shadow-sm"></div>
               ))}
            </div>

            {/* Top Layer */}
            <div className="relative w-48 h-20 -mt-2 bg-gradient-to-r from-pink-400 via-pink-300 to-pink-400 rounded-lg mx-auto shadow-md border-b-4 border-pink-500 z-10 flex items-center justify-center">
                 {/* Top Frosting Surface */}
                 <div className="absolute -top-4 w-full h-8 bg-pink-200 rounded-[50%] shadow-inner"></div>
            </div>

            {/* Candles */}
            <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 flex gap-6 z-20">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col items-center relative">
                  {/* Flame */}
                  {!blown && (
                    <div className="absolute -top-6 w-4 h-6 bg-gradient-to-t from-orange-500 via-yellow-300 to-white rounded-full blur-[1px] animate-[bounce_1s_infinite] shadow-[0_0_20px_orange]"></div>
                  )}
                  {/* Smoke when blown */}
                  {blown && (
                    <div className="absolute -top-12 w-4 h-16 opacity-60">
                       <div className="w-2 h-2 bg-gray-300 rounded-full absolute bottom-0 animate-[ping_1.5s_ease-out_infinite] delay-75"></div>
                       <div className="w-1 h-1 bg-gray-300 rounded-full absolute bottom-4 animate-[ping_2s_ease-out_infinite]"></div>
                    </div>
                  )}
                  {/* Candle Stick */}
                  <div className={`w-3 h-12 ${i % 2 === 0 ? 'bg-blue-400' : 'bg-green-400'} rounded-sm border border-black/10 relative overflow-hidden`}>
                     <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%)] bg-[length:10px_10px]"></div>
                  </div>
                  {/* Candle Base */}
                  <div className="w-4 h-1 bg-white/50 rounded-full mt-[-2px]"></div>
                </div>
              ))}
            </div>
        </div>

      </div>

      <div className="mt-8 text-center min-h-[60px]">
        {!blown && (
           !listening ? (
             <div className="flex flex-col items-center gap-3">
               {!error ? (
                  <button 
                    onClick={startListening}
                    className="flex items-center gap-2 px-6 py-2 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-full transition-all shadow-[0_0_15px_rgba(236,72,153,0.5)]"
                  >
                    <Mic size={20} /> ENABLE MIC TO BLOW
                  </button>
               ) : (
                 <div className="flex flex-col items-center animate-pulse">
                    <p className="text-pink-300 font-bold mb-2 flex items-center gap-2 text-sm">
                       <MicOff size={16} /> {error}
                    </p>
                    <button 
                      onClick={blowOut}
                      className="flex items-center gap-2 px-6 py-2 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-all"
                    >
                      <MousePointerClick size={20} /> TAP CAKE TO BLOW
                    </button>
                 </div>
               )}
             </div>
           ) : (
             <div className="flex flex-col items-center">
               <div className="flex items-center gap-2 text-pink-400 animate-pulse mb-2 font-bold">
                 <Wind size={20} /> BLOW HARDER!
               </div>
               <div className="w-48 h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-700 shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-75"
                    style={{ width: `${Math.min((volume / BLOW_THRESHOLD) * 100, 100)}%` }}
                  ></div>
               </div>
               <p className="text-xs text-gray-400 mt-2 font-mono">Intensity: {Math.round(volume)}%</p>
             </div>
           )
        )}
      </div>
    </div>
  );
};

export default CandleBlow;