import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Incident, Drone } from '../types';
import { AlertCircle, Zap, Navigation } from 'lucide-react';

interface TacticalMapProps {
  incidents: Incident[];
  drones: Drone[];
  onSelectIncident: (incident: Incident) => void;
}

export default function TacticalMap({ incidents, drones, onSelectIncident }: TacticalMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const getCoordinates = (key: string) => {
    if (!key) return { x: dimensions.width / 2, y: dimensions.height / 2 };
    const match = key.match(/Sector-([A-D])-([0-9])/);
    if (!match) return { x: dimensions.width / 2, y: dimensions.height / 2 };
    const sector = match[1].charCodeAt(0) - 65; 
    const index = parseInt(match[2]); 
    
    return {
      x: (dimensions.width / 5) * (sector + 1),
      y: (dimensions.height / 11) * (index + 1),
    };
  };

  return (
    <div 
      ref={containerRef} 
      className="relative bg-[#0D1117] overflow-hidden rounded-xl border border-aegis-border m-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)]"
    >
      {/* Grid Lines */}
      <div className="absolute inset-0 flex flex-col pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex-1 border-b border-white/[0.03]" />
        ))}
      </div>
      <div className="absolute inset-0 flex pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex-1 border-r border-white/[0.03]" />
        ))}
      </div>

      {/* Crosshair Dots */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        {Array.from({ length: 16 }).map((_, i) => (
          <div 
            key={i} 
            className="absolute w-1 h-1 bg-aegis-primary rounded-full"
            style={{ 
              left: `${(i % 4) * 25 + 12.5}%`, 
              top: `${Math.floor(i / 4) * 25 + 12.5}%`,
              transform: 'translate(-50%, -50%)' 
            }}
          />
        ))}
      </div>

      {/* Sector Labels */}
      <div className="absolute inset-0 pointer-events-none opacity-20 font-mono text-[10px] font-bold text-gray-500">
        {/* Horizontal Labels (A-D) */}
        <div className="absolute top-2 w-full flex">
          {['A', 'B', 'C', 'D'].map((label, i) => (
            <div key={label} className="flex-1 text-center" style={{ marginLeft: i === 0 ? '20%' : '0' }}>SECTOR_{label}</div>
          ))}
        </div>
        {/* Vertical Labels (0-9) */}
        <div className="absolute left-2 h-full flex flex-col pt-[5%]">
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} className="flex-1 flex items-center">R_{i.toString().padStart(2, '0')}</div>
          ))}
        </div>
      </div>

      <div className="scanning-line opacity-10" />
      
      <div className="absolute top-4 left-4 text-[10px] font-mono text-gray-600 uppercase tracking-widest pointer-events-none">
        SIM_ENV_04_ACTIVE // NEW_CENTURY_GRID
      </div>

      {/* Incidents */}
      {incidents.map((incident) => {
        const coords = getCoordinates(incident.locationKey);
        const isCritical = incident.severity > 7;
        return (
          <motion.div
            key={incident.id}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute cursor-pointer group"
            style={{ left: coords.x, top: coords.y, transform: 'translate(-50%, -50%)' }}
            onClick={() => onSelectIncident(incident)}
          >
            <div className={`relative flex items-center justify-center`}>
              <motion.div
                animate={{ scale: [1, 2, 1], opacity: [0.4, 0.1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className={`absolute w-32 h-32 rounded-full ${
                  isCritical ? 'bg-aegis-alert/20 border border-aegis-alert' : 'bg-aegis-primary/10 border border-aegis-primary/40'
                }`}
              />
              <div className={`w-2 h-2 rounded-full ${isCritical ? 'bg-aegis-alert' : 'bg-aegis-primary'} animate-pulse shadow-[0_0_10px_currentColor]`} />
              
              {/* Incident Label */}
              <div className="absolute top-full mt-4 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap bg-black/90 border border-aegis-border px-3 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider text-aegis-text">
                <span className={isCritical ? 'text-aegis-alert' : 'text-aegis-primary'}>
                  THREAT LVL {incident.severity}: {incident.type}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Drones */}
      {drones.map((drone) => {
        let dronePos = { x: drone.location.x * dimensions.width / 100, y: drone.location.y * dimensions.height / 100 };
        
        if (drone.status === 'en-route' && drone.targetIncidentId) {
          const targetIncident = incidents.find(i => i.id === drone.targetIncidentId);
          if (targetIncident) {
            const targetCoords = getCoordinates(targetIncident.locationKey);
            // We want it to be *near* the target, but slightly offset
            dronePos = targetCoords;
          }
        }

        return (
          <motion.div
            key={drone.id}
            animate={{ x: dronePos.x, y: dronePos.y }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute"
            style={{ transform: 'translate(-50%, -50%)' }}
          >
            <div className={`relative group p-1 border backdrop-blur-sm transition-colors duration-300 ${
              drone.status === 'idle' ? 'border-aegis-secondary/40 bg-aegis-secondary/5' :
              drone.status === 'en-route' ? 'border-aegis-primary/60 bg-aegis-primary/10' :
              drone.status === 'on-site' ? 'border-aegis-success/60 bg-aegis-success/10' :
              'border-purple-500/60 bg-purple-500/10'
            }`}>
              <div className={`text-[8px] font-mono font-bold ${
                drone.status === 'idle' ? 'text-aegis-secondary' :
                drone.status === 'en-route' ? 'text-aegis-primary' :
                drone.status === 'on-site' ? 'text-aegis-success' :
                'text-purple-500'
              }`}>
                D-{(drone.id || '').split('-')[1]?.toUpperCase() || (drone.id || '').toUpperCase()}
              </div>
              
              {/* Mini Battery Bar */}
              <div className="mt-0.5 w-full bg-black/40 h-0.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    drone.battery > 50 ? 'bg-aegis-success' : drone.battery > 20 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${drone.battery}%` }}
                />
              </div>

              <div className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 transition-colors duration-300 ${
                drone.status === 'idle' ? 'bg-aegis-secondary shadow-[0_0_5px_#4D9FFF]' :
                drone.status === 'en-route' ? 'bg-aegis-primary shadow-[0_0_5px_#00D1FF]' :
                drone.status === 'on-site' ? 'bg-aegis-success shadow-[0_0_5px_#00E699]' :
                'bg-purple-500 shadow-[0_0_5px_#a855f7]'
              }`}></div>
              
              {/* Drone Label */}
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 border border-aegis-border text-white px-2 py-1 rounded text-[8px] font-bold whitespace-nowrap z-50">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 uppercase">UAV OPS //</span>
                    <span className={
                      drone.status === 'idle' ? 'text-aegis-secondary' :
                      drone.status === 'en-route' ? 'text-aegis-primary' :
                      drone.status === 'on-site' ? 'text-aegis-success' :
                      'text-purple-400'
                    }>{drone.status.toUpperCase()}</span>
                  </div>
                  {drone.status === 'en-route' && drone.targetIncidentId && (
                    <div className="text-aegis-primary border-t border-white/10 pt-0.5 mt-0.5">
                      TARGET: {drone.targetIncidentId.slice(0, 8)}...
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 mt-0.5 text-gray-500 font-mono">
                    <span>BAT: {Math.round(drone.battery)}%</span>
                    <span>VEL: {Math.round(drone.speed || 0)} KM/H</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Compass Overlay */}
      <div className="absolute bottom-4 right-4 flex items-center gap-4 text-gray-600">
        <div className="text-right">
          <div className="text-[9px] font-mono">SECTOR_ID: DELTA-7</div>
          <div className="text-[9px] font-mono">34.22.115 // 102.83.02</div>
        </div>
        <div className="p-1.5 border border-aegis-border rounded-full opacity-50">
          <Navigation size={14} />
        </div>
      </div>
    </div>
  );
}
