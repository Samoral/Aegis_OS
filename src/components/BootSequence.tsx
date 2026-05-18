import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Shield, Cpu, Activity, Zap } from 'lucide-react';

export default function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const bootLogs = [
    "INITIALIZING AEGIS KERNEL V4.2.0-STABLE...",
    "LOADING NEURAL WEIGHTS: URBAN_GRID_ALPHA_09",
    "CONNECTING TO MUNICIPAL SENSOR NETWORK...",
    "ESTABLISHING SECURE SAT-LINK (DELTA-9)...",
    "DECRYPTION KEY VERIFIED: AEGIS-77-SYMMETRIC",
    "DOCKING UAV FLEET MODULES...",
    "SYNCING REAL-TIME TRAFFIC NODE 402...",
    "CALIBRATING AIR QUALITY SPECTROSCOPY...",
    "BYPASSING HUMAN LATENCY PROTOCOLS...",
    "SYSTEM STATUS: ALL CORE MODULES NOMINAL.",
    "OS KERNEL READY. HANDING OVER PRIVILEGED CONTROL..."
  ];

  useEffect(() => {
    let currentLog = 0;
    const interval = setInterval(() => {
      if (currentLog < bootLogs.length) {
        setLogs(prev => [...prev, bootLogs[currentLog]]);
        currentLog++;
        setProgress((currentLog / bootLogs.length) * 100);
      } else {
        clearInterval(interval);
        setTimeout(onComplete, 1200);
      }
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center font-mono p-6">
      <div className="absolute inset-0 pixel-grid opacity-10 pointer-events-none" />
      
      <div className="w-full max-w-md space-y-12 relative">
        <div className="flex flex-col items-center space-y-6">
          <motion.div 
            animate={{ 
              rotate: 360,
              scale: [1, 1.1, 1],
              opacity: [0.8, 1, 0.8]
            }}
            transition={{ 
              rotate: { duration: 10, repeat: Infinity, ease: "linear" },
              scale: { duration: 2, repeat: Infinity },
              opacity: { duration: 0.1, repeat: Infinity, repeatType: 'reverse' }
            }}
            className="text-aegis-primary relative"
          >
            <Shield size={64} className="glow-primary" />
            <motion.div 
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <Zap size={24} className="fill-current" />
            </motion.div>
          </motion.div>
          <div className="text-center">
            <h1 className="text-2xl font-black tracking-[0.4em] text-white glitch-text uppercase">Aegis <span className="text-aegis-primary">OS</span></h1>
            <p className="text-[10px] text-gray-600 mt-2 tracking-[0.2em] font-black uppercase">Field Command Terminal v4.2</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-[1px]">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-aegis-primary shadow-[0_0_15px_#00D1FF] rounded-full"
            />
          </div>
          <div className="flex justify-between text-[10px] text-gray-500 font-black tracking-widest">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-aegis-primary animate-ping" />
              SYSTEM_INIT
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        <div className="bg-black/60 backdrop-blur-md border border-white/5 rounded-lg p-5 h-56 overflow-hidden flex flex-col-reverse tactical-border tactical-border-tl tactical-border-br">
          <div className="space-y-2">
            {logs.map((log, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-[10px] flex items-start gap-3"
              >
                <span className="text-gray-700 font-bold">[{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}]</span>
                <span className={i === logs.length - 1 ? 'text-white font-black' : 'text-aegis-primary/70'}>{log}</span>
              </motion.div>
            ))}
            <motion.div 
              animate={{ opacity: [0, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="w-2 h-4 bg-aegis-primary inline-block ml-3 mt-2" 
            />
          </div>
        </div>

        <div className="flex items-center justify-center gap-10 opacity-20">
          <Cpu size={20} className="text-gray-400" />
          <Activity size={20} className="text-gray-400" />
          <Terminal size={20} className="text-gray-400" />
        </div>
      </div>
    </div>
  );
}
