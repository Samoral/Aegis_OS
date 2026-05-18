import { motion } from 'motion/react';
import { CityStats } from '../types';
import { Wind, Thermometer, Car, CloudRain, ShieldCheck, Gauge, Activity, Clock, Wifi, Cpu } from 'lucide-react';

interface SensorPanelProps {
  stats: CityStats;
}

export default function SensorPanel({ stats }: SensorPanelProps) {
  // Generate pseudo-random bars for the seismic visual
  const bars = [15, 30, 45, 60, 40, 25, 35, 55, 45, 20, 25, 40, 60, 30, 15, 40, 60, 30];

  return (
    <div className="h-full p-6 flex flex-col bg-aegis-card/40 border-t border-aegis-border relative overflow-hidden">
       <div className="flex items-center justify-between mb-8">
         <div className="flex items-center gap-3">
            <Activity size={18} className="text-aegis-primary" />
            <h2 className="font-mono font-bold tracking-[0.2em] text-xs uppercase text-gray-500">Seismic Load</h2>
         </div>
         <Activity size={18} className="text-aegis-primary opacity-60" />
       </div>

       <div className="flex-1 flex items-end justify-between gap-1 mb-4">
         {bars.map((height, i) => (
           <motion.div
             key={i}
             initial={{ height: 0 }}
             animate={{ height: `${height}%` }}
             transition={{ delay: i * 0.05 }}
             className="flex-1 bg-aegis-primary rounded-sm opacity-80 hover:opacity-100 transition-opacity"
           />
         ))}
       </div>

       <div className="flex items-center justify-between font-mono text-[9px] text-gray-600 font-bold tracking-widest pt-4 border-t border-white/5">
         <span>08:00</span>
         <div className="flex items-center gap-3">
           <span className="text-gray-500">PREDICTED STABILITY:</span>
           <span className="text-aegis-primary">84%</span>
         </div>
         <span>20:00</span>
       </div>
    </div>
  );
}
