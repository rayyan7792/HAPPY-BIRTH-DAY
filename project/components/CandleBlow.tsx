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

  const startListening = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      
      setListening(true);
      checkVolume();
    } catch (err) {
      console.error("Mic access denied:", err);
      setListening(false);
      setError("Microphone not found or blocked. Tap the cake instead!");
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
    setBlown(true);
    setListening(false);
    onBlowout();
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-black/40 rounded-xl backdrop-blur-sm border border-green-500/30 my-8 w-full max-w-md mx-auto">
      <h3 className="text-xl font-cyber text-green-400 mb-6 uppercase tracking-wider text-center">
        {blown ? "MISSION ACCOMPLISHED" : "PROTOCOL: EXTINGUISH FLAME"}
      </h3>
      
      <div className="relative cursor-pointer group" onClick={blowOut}>
        {/* Tooltip hint for clicking */}
        {!blown && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white/10 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Click to blow out manually
          </div>
        )}

        {/* Cake Base */}
        <div className="w-48 h-32 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg relative flex items-center justify-center shadow-[0_0_30px_rgba(236,72,153,0.5)] transition-transform group-active:scale-95">
          <div className="text-white font-fancy text-2xl z-10">Happy Birthday</div>
          {/* Icing */}
          <div className="absolute -top-4 w-full h-8 bg-pink-300 rounded-full"></div>
        </div>

        {/* Candles */}
        <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 flex gap-4">
           {[1, 2, 3].map((i) => (
             <div key={i} className="flex flex-col items-center">
               {/* Flame */}
               {!blown && (
                 <div className="w-4 h-8 bg-orange-500 rounded-full blur-[2px] animate-bounce mb-1 shadow-[0_0_20px_orange]">
                    <div className="w-2 h-4 bg-yellow-300 rounded-full mx-auto mt-2"></div>
                 </div>
               )}
               {/* Smoke when blown */}
               {blown && (
                 <div className="w-4 h-16 -mt-8 relative overflow-hidden">
                    <div className="w-2 h-2 bg-gray-400 rounded-full absolute bottom-0 animate-[ping_1s_ease-out_infinite] opacity-50"></div>
                 </div>
               )}
               {/* Candle Stick */}
               <div className="w-3 h-12 bg-gradient-to-b from-blue-300 to-blue-500 rounded-sm"></div>
             </div>
           ))}
        </div>
      </div>

      <div className="mt-8 text-center min-h-[60px]">
        {!blown && (
           !listening ? (
             <div className="flex flex-col items-center gap-3">
               {!error ? (
                  <button 
                    onClick={startListening}
                    className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-500 text-black font-bold rounded-full transition-all"
                  >
                    <Mic size={20} /> ENABLE MIC TO BLOW
                  </button>
               ) : (
                 <div className="flex flex-col items-center animate-pulse">
                    <p className="text-red-400 font-bold mb-2 flex items-center gap-2">
                       <MicOff size={16} /> {error}
                    </p>
                    <button 
                      onClick={blowOut}
                      className="flex items-center gap-2 px-6 py-2 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-all"
                    >
                      <MousePointerClick size={20} /> TAP HERE TO BLOW
                    </button>
                 </div>
               )}
               
               {!error && <p className="text-xs text-gray-400">(Or just tap the cake)</p>}
             </div>
           ) : (
             <div className="flex flex-col items-center">
               <div className="flex items-center gap-2 text-green-400 animate-pulse mb-2">
                 <Wind size={20} /> BLOW INTO MIC...
               </div>
               <div className="w-48 h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                  <div 
                    className="h-full bg-green-500 transition-all duration-75"
                    style={{ width: `${Math.min((volume / BLOW_THRESHOLD) * 100, 100)}%` }}
                  ></div>
               </div>
               <p className="text-xs text-gray-400 mt-2">Level: {Math.round(volume)}</p>
             </div>
           )
        )}
        {blown && (
          <div className="text-green-400 font-bold animate-pulse text-xl">
            WISH GRANTED!
          </div>
        )}
      </div>
    </div>
  );
};

export default CandleBlow;