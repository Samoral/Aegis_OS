import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Incident, ThreatAnalysis } from '../types';
import { Brain, Cpu, Users, ArrowRight, ShieldCheck, Zap, Activity } from 'lucide-react';

interface AICommandCenterProps {
  incident?: Incident;
  isAnalyzing: boolean;
  availableDronesCount: number;
  onDispatch: (incidentId: string, count: number) => void;
}

export default function AICommandCenter({ incident, isAnalyzing, availableDronesCount, onDispatch }: AICommandCenterProps) {
  const [dispatchCount, setDispatchCount] = useState(1);
  if (!incident) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-gray-500 border-l border-aegis-border bg-aegis-card/40 backdrop-blur-sm">
        <div className="relative mb-8">
          <Brain size={48} className="text-aegis-primary/20" />
          <motion.div 
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 flex items-center justify-center"
          >
             <Zap size={24} className="text-aegis-primary" />
          </motion.div>
        </div>
        <h3 className="font-display font-black text-xs uppercase tracking-[0.3em] mb-4 text-aegis-text">Neural Link Standby</h3>
        <p className="max-w-[220px] text-[11px] font-mono leading-relaxed opacity-40 uppercase tracking-widest text-center">
          Awaiting field data uplink. Select an active threat node to initiate tactical evaluation sequence.
        </p>
      </div>
    );
  }

  const { analysis } = incident;

  return (
    <div className="h-full flex flex-col bg-aegis-card border-l border-aegis-border w-full overflow-y-auto custom-scrollbar">
      <div className="p-5 border-b border-aegis-border flex items-center justify-between bg-black/20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-aegis-primary/10 rounded border border-aegis-primary/20">
            <Brain className="text-aegis-primary" size={18} />
          </div>
          <div>
            <h2 className="font-display font-black tracking-[0.15em] text-[11px] uppercase text-aegis-text">Tactical Analysis</h2>
            <div className="flex items-center gap-2 mt-0.5">
               <span className="w-1.5 h-1.5 rounded-full bg-aegis-success animate-pulse"></span>
               <span className="text-[9px] font-mono text-gray-500 uppercase tracking-tighter">Live Neural Feed</span>
            </div>
          </div>
        </div>
        <div className="font-mono text-[10px] text-gray-600 font-bold uppercase tracking-widest">v4.2 PRO</div>
      </div>

      <div className="p-6 flex-1 space-y-10">
        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <motion.div 
              key="analyzing"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="space-y-8 flex flex-col items-center py-20"
            >
              <div className="relative">
                <div className="w-20 h-20 border-2 border-aegis-primary/10 border-t-aegis-primary rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-10 h-10 bg-aegis-primary/20 rounded-full flex items-center justify-center"
                  >
                    <Activity size={20} className="text-aegis-primary" />
                  </motion.div>
                </div>
              </div>
              <div className="text-center">
                <span className="block text-xs font-mono text-aegis-primary uppercase tracking-[0.4em] mb-2 font-black">Decrypting Packets</span>
                <span className="text-[9px] font-mono text-gray-600 uppercase tracking-widest">Assembling City Sensor Matrix...</span>
              </div>
            </motion.div>
          ) : analysis ? (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-10"
            >
              {/* Circular Risk Index */}
              <div className="flex items-center justify-center p-6 bg-black/40 rounded-xl tactical-border tactical-border-tl tactical-border-br border-white/5">
                <div className="relative h-40 w-40">
                  <svg className="transform -rotate-90 w-40 h-40">
                    <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/5" />
                    <motion.circle 
                      initial={{ strokeDashoffset: 465 }}
                      animate={{ strokeDashoffset: 465 - (465 * (incident.severity * 10) / 100) }}
                      cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="8" fill="transparent" 
                      strokeDasharray="465" 
                      strokeLinecap="round"
                      className={analysis.riskLevel === 'Extreme' ? 'text-aegis-alert glow-alert' : 'text-aegis-primary glow-primary'} 
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-display font-black tracking-tighter text-white">{incident.severity * 10}</span>
                    <span className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em]">Risk Index</span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white/5 p-4 border border-white/5 rounded-lg">
                    <div className="text-[10px] text-gray-500 font-mono uppercase mb-2 font-bold tracking-widest">Threat Code</div>
                    <div className="font-display font-black text-base tracking-[0.1em] text-aegis-text">{analysis.classification}</div>
                 </div>
                 <div className="bg-white/5 p-4 border border-white/5 rounded-lg">
                    <div className="text-[10px] text-gray-500 font-mono uppercase mb-2 font-bold tracking-widest">Risk Tier</div>
                    <div className={`font-display font-black text-base tracking-[0.1em] uppercase ${
                      analysis.riskLevel === 'Extreme' ? 'text-aegis-alert' :
                      analysis.riskLevel === 'High' ? 'text-cyan-400' :
                      'text-aegis-success'
                    }`}>{analysis.riskLevel}</div>
                 </div>
              </div>

              {/* Strategy Details */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-[1px] flex-1 bg-aegis-border" />
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] whitespace-nowrap">Neural Directive</p>
                    <div className="h-[1px] flex-1 bg-aegis-border" />
                  </div>
                  <div className="text-xs text-aegis-text leading-relaxed font-sans bg-white/5 p-4 rounded-lg border border-white/5 shadow-inner">
                    {analysis.responseStrategy}
                  </div>
                </div>

                <div className="pt-6 border-t border-aegis-border space-y-6">
                  <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] flex items-center justify-between">
                    Resource Deployment
                    <span className="text-aegis-primary animate-pulse font-mono tracking-tighter">[CMD_READY]</span>
                  </h3>
                  
                  <div className="bg-white/5 p-5 rounded-xl border border-white/5 space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-400 font-black uppercase tracking-widest">Available Assets</span>
                      <span className="text-aegis-secondary font-mono font-black border-b-2 border-aegis-secondary pb-0.5">{availableDronesCount} UAVs</span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between font-mono text-[10px] text-gray-500">
                        <span>SELECT DENSITY</span>
                        <span>{dispatchCount} UNITS</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max={Math.max(1, availableDronesCount)} 
                        value={dispatchCount}
                        onChange={(e) => setDispatchCount(parseInt(e.target.value))}
                        className="w-full accent-aegis-primary bg-white/10 h-1.5 rounded-full appearance-none cursor-pointer"
                      />
                    </div>

                    <button 
                      onClick={() => onDispatch(incident.id, dispatchCount)}
                      disabled={availableDronesCount === 0}
                      className="w-full py-3.5 bg-aegis-primary hover:bg-cyan-600 disabled:opacity-30 disabled:hover:bg-aegis-primary text-black text-xs font-black uppercase rounded-lg tracking-[0.2em] transition-all glow-primary active:scale-[0.98]"
                    >
                      Deploy {dispatchCount} Drone{dispatchCount > 1 ? 's' : ''}
                    </button>
                  </div>
                </div>
              </div>

              {/* Status Feed Footer */}
              <div className="bg-black/40 p-4 rounded-xl flex items-center gap-4 border border-white/5">
                <div className="w-10 h-10 rounded-full bg-aegis-success/10 flex items-center justify-center text-aegis-success border border-aegis-success/20">
                  <ShieldCheck size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-aegis-text uppercase tracking-widest">Node Authenticated</span>
                  <span className="text-[9px] font-mono text-gray-600 tracking-tighter uppercase">Protocol Alpha-7-Verified</span>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
