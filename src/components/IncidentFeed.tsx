import { motion, AnimatePresence } from 'motion/react';
import { Incident } from '../types';
import { ShieldAlert, Clock, MapPin, Activity } from 'lucide-react';

interface IncidentFeedProps {
  incidents: Incident[];
  selectedId?: string;
  onSelect: (incident: Incident) => void;
}

export default function IncidentFeed({ incidents, selectedId, onSelect }: IncidentFeedProps) {
  return (
    <div className="flex flex-col h-full bg-transparent">
      <div className="p-6 border-b border-aegis-border flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 relative z-10">
          <Activity size={18} className="text-aegis-primary" />
          <h2 className="font-mono font-bold tracking-[0.2em] text-xs uppercase text-gray-500 italic">Live Incidents</h2>
        </div>
        <div className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] font-mono text-gray-500 font-bold uppercase tracking-widest">
           {incidents.length} Active
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {incidents.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-gray-700 h-full">
               <ShieldAlert size={48} className="opacity-10 mb-4" />
               <p className="text-[10px] font-black tracking-[0.4em] uppercase text-center opacity-40">Scanning for anomalies...</p>
            </div>
          ) : (
            incidents.map((incident) => (
              <motion.div
                key={incident.id}
                layout
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                onClick={() => onSelect(incident)}
                className={`p-6 border-b border-aegis-border/20 cursor-pointer transition-all relative group flex flex-col gap-3 min-w-0 ${
                  selectedId === incident.id ? 'bg-white/[0.03]' : 'hover:bg-white/[0.01]'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className={`px-2 py-0.5 text-[9px] font-black font-mono border rounded-sm ${
                    incident.severity > 7 
                      ? 'text-aegis-alert bg-aegis-alert/10 border-aegis-alert/40' 
                      : 'text-aegis-primary bg-aegis-primary/10 border-aegis-primary/40'
                  }`}>
                    AE-{incident.id.slice(0, 3).toUpperCase()}
                  </div>
                  <span className="text-[9px] font-mono text-gray-600 font-bold">
                    {new Date(incident.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                
                <div>
                   <h3 className="text-base font-display font-black text-white italic tracking-tighter uppercase mb-1">
                      {incident.locationKey}
                   </h3>
                   <p className="text-xs text-gray-500 font-mono line-clamp-2 leading-relaxed">
                      {incident.description}
                   </p>
                </div>

                <div className="flex items-center gap-2 mt-1">
                   <div className="w-1.5 h-1.5 rounded-full bg-aegis-primary animate-pulse" />
                   <span className="text-[9px] font-mono text-aegis-primary/60 font-black uppercase tracking-widest">Detecting</span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
