import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

export const RaynexPortal: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black z-0 pointer-events-none"></div>

      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
        onClick={onLogout}
        className="absolute top-6 left-6 flex items-center gap-2 text-gray-500 hover:text-white transition-colors z-20"
      >
        <ArrowLeft size={20} /> Back
      </motion.button>

      {/* Main Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 text-center space-y-6 p-12 border border-dashed border-gray-800 rounded-3xl bg-gray-900/30 backdrop-blur-sm"
      >
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-gray-500">
          CUSTOM PAGE
        </h1>
        
        <p className="text-gray-500 font-mono text-lg tracking-widest uppercase">
          [Content to be added by user]
        </p>

        {/* Subtle pulsing indicator */}
        <div className="w-2 h-2 bg-green-500 rounded-full mx-auto mt-8 animate-ping opacity-50"></div>
      </motion.div>

    </div>
  );
};
