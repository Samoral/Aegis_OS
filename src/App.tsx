/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Shield, Terminal, Zap, Menu, Wifi, ShieldCheck, Battery, ShieldAlert, MapPin, Cpu, ArrowLeft, MessageSquare } from 'lucide-react';
import { Incident, Drone, CityStats } from './types';
import TacticalMap from './components/TacticalMap';
import IncidentFeed from './components/IncidentFeed';
import AICommandCenter from './components/AICommandCenter';
import SensorPanel from './components/SensorPanel';
import AIAgent from './components/AIAgent';
import BootSequence from './components/BootSequence';
import LandingPage from './components/LandingPage';

interface Notification {
  id: string;
  message: string;
  type: 'info' | 'alert' | 'success';
}

export default function App() {
  const [isLanding, setIsLanding] = useState(true);
  const [isBooting, setIsBooting] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'network' | 'intel' | 'archive' | 'map' | 'alerts' | 'command'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [drones, setDrones] = useState<Drone[]>([]);
  const [systemLogs, setSystemLogs] = useState<{id: string, message: string, time: string, type: string}[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [osStatus, setOsStatus] = useState('OPERATIONAL');
  const [cityStats, setCityStats] = useState<CityStats>({
    weather: { temp: 21, windSpeed: 12, precipitation: 'Clear' },
    traffic: { flow: 85, congestionPoints: 0 },
    airQuality: { index: 42, status: 'Good' },
    networkLatency: 42
  });

  const addNotification = useCallback((message: string, type: Notification['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    const newLog = { id, message, type, time: new Date().toLocaleTimeString() };
    setSystemLogs(prev => [newLog, ...prev].slice(0, 50));
    setNotifications(prev => [...prev, { id, message, type }].slice(-5));
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  // Fetch Sensor Data
  const updateSensors = useCallback(async () => {
    try {
      const res = await fetch('/api/sensors/city-state', { signal: AbortSignal.timeout(3000) });
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const data = await res.json();
      setCityStats(data);
    } catch (error: any) {
      // Quietly log to console, only log to system logs if it's a persistent issue or non-fetch error
      console.warn('Sensor update sync deferred:', error.message || error);
      if (error.name !== 'TypeError' && error.name !== 'TimeoutError') {
        addNotification('SENSOR_SYNC_DELAY: Retrying connection...', 'info');
      }
    }
  }, [addNotification]);

  useEffect(() => {
    const sensorTimer = setInterval(updateSensors, 5000);
    return () => clearInterval(sensorTimer);
  }, [updateSensors]);

  // Initialize Drones
  useEffect(() => {
    const initialDrones: Drone[] = Array.from({ length: 5 }).map((_, i) => ({
      id: `uav-${i}`,
      status: 'idle',
      battery: 85 + Math.random() * 15,
      speed: 0,
      location: { x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 }
    }));
    setDrones(initialDrones);
  }, []);

  // Simulation: Generate Incident
  const generateIncident = useCallback(async () => {
    try {
      const res = await fetch('/api/simulation/random-event');
      const data = await res.json();
      
      const newIncident: Incident = {
        id: Math.random().toString(36).substr(2, 9),
        type: data.type,
        description: data.description,
        severity: data.severity,
        locationKey: data.locationKey,
        timestamp: new Date().toISOString(),
        status: 'active'
      };

      setIncidents(prev => [newIncident, ...prev].slice(0, 10));
      addNotification(`NEW THREAT DETECTED: Sector ${data.locationKey}`, 'alert');
    } catch (error) {
      console.error('Simulation error:', error);
    }
  }, []);

  // Simulation Timer
  useEffect(() => {
    const timer = setInterval(() => {
      if (Math.random() > 0.85 && incidents.length < 5) {
        generateIncident();
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [generateIncident, incidents.length]);

  // AI Analysis Logic
  const analyzeThreat = async (incident: Incident) => {
    if (incident.analysis || isAnalyzing) return;
    
    setIsAnalyzing(true);
    setOsStatus('ANALYZING');
    
    // Set status to analyzing in the feed
    setIncidents(prev => prev.map(i => i.id === incident.id ? { ...i, status: 'analyzing' } : i));

    try {
      const res = await fetch('/api/analyze-threat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incident, cityStats })
      });
      const analysis = await res.json();
      addNotification(`THREAT ANALYZED: Tactical Plan Generated`, 'success');
      
      const updatedIncident = { ...incident, analysis, status: 'active' as const };
      
      setIncidents(prev => prev.map(i => i.id === incident.id ? updatedIncident : i));
      setSelectedIncident(updatedIncident);
      
      // Dispatch drones
      setDrones(prev => prev.map((drone, idx) => {
        if (idx < 2) {
          return { ...drone, status: 'en-route', targetIncidentId: incident.id };
        }
        return drone;
      }));

    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
      setOsStatus('OPERATIONAL');
    }
  };

  const handleDispatchDrones = useCallback((incidentId: string, count: number) => {
    setDrones(prev => {
      let dispatched = 0;
      return prev.map(drone => {
        if (drone.status === 'idle' && dispatched < count) {
          dispatched++;
          return { ...drone, status: 'en-route', targetIncidentId: incidentId, speed: 45 + Math.random() * 15 };
        }
        return drone;
      });
    });
    addNotification(`DISPATCHED ${count} UAVS TO SECTOR`, 'success');
  }, [addNotification]);

  // Telemetry Simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setDrones(prev => prev.map(drone => {
        if (drone.status === 'idle') {
          return { ...drone, speed: 0, battery: Math.min(100, drone.battery + 0.05) };
        }
        
        let newSpeed = drone.speed;
        if (drone.status === 'en-route') newSpeed = 60 + Math.random() * 20;
        if (drone.status === 'on-site') newSpeed = 5 + Math.random() * 5;
        if (drone.status === 'returning') newSpeed = 40 + Math.random() * 10;

        return { 
          ...drone, 
          speed: newSpeed,
          battery: Math.max(0, drone.battery - 0.1)
        };
      }));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selectedIncident && !selectedIncident.analysis) {
      analyzeThreat(selectedIncident);
    }
  }, [selectedIncident]);

  return (
    <div className={`relative flex flex-col bg-aegis-bg text-aegis-text ${isLanding ? 'h-screen overflow-y-auto scroll-smooth' : 'h-screen overflow-hidden'}`}>
      <AnimatePresence mode="wait">
        {isLanding ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full"
          >
            <LandingPage onStart={() => {
              setIsLanding(false);
              setIsBooting(true);
            }} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col h-full w-full relative"
          >
            <AnimatePresence>
              {isBooting && <BootSequence onComplete={() => setIsBooting(false)} />}
            </AnimatePresence>

            {/* CRT Overlay */}
            <div className="absolute inset-0 crt-overlay opacity-20 z-[45] pointer-events-none" />
            
            {/* OS Header */}
            <header className="h-16 bg-black border-b border-aegis-border flex items-center justify-between px-6 z-50 shrink-0">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-aegis-primary rounded flex items-center justify-center font-black text-aegis-bg shadow-[0_0_15px_rgba(0,209,255,0.4)]">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="font-display font-black text-lg italic tracking-tighter uppercase leading-none text-white">AEGIS OS</h1>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-aegis-success animate-pulse" />
                      <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">System Nominal</span>
                    </div>
                  </div>
                </div>

                <div className="hidden md:flex items-center gap-1 ml-8 h-10 bg-white/5 p-1 rounded border border-white/5">
                  {(['dashboard', 'network', 'intel', 'archive'] as const).map((view) => (
                    <button
                      key={view}
                      onClick={() => setActiveView(view)}
                      className={`px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeView === view 
                          ? 'bg-aegis-primary text-black shadow-[0_0_10px_rgba(0,209,255,0.4)]' 
                          : 'text-gray-500 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {view}
                    </button>
                  ))}
                </div>
              </div>

              <div className="hidden lg:flex items-center gap-12 font-mono text-[10px] font-bold tracking-widest">
                 <div className="flex items-center gap-4 text-gray-400">
                   <span>CPU: <span className="text-white">24%</span></span>
                   <span>MEM: <span className="text-white">3.1GB</span></span>
                 </div>
                 <div className="w-[1px] h-4 bg-white/10" />
                 <div className="text-white">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </header>

            {/* View Container */}
            <main className="flex-1 overflow-hidden relative">
              <AnimatePresence mode="wait">
                {activeView === 'dashboard' && (
                  <motion.div 
                    key="dashboard"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="h-full flex overflow-hidden"
                  >
                    {/* Left Sidebar: Tactical Feed */}
                    <aside className="w-80 border-r border-aegis-border bg-black/40 flex flex-col shrink-0">
                      <div className="flex-1 min-h-0">
                        <IncidentFeed 
                          incidents={incidents} 
                          selectedId={selectedIncident?.id}
                          onSelect={setSelectedIncident}
                        />
                      </div>
                      <div className="h-64 border-t border-aegis-border">
                        <SensorPanel stats={cityStats} />
                      </div>
                    </aside>

                    {/* Main Area: Map */}
                    <div className="flex-1 relative bg-black/60 digital-grid">
                      <TacticalMap incidents={incidents} drones={drones} onSelectIncident={setSelectedIncident} />
                      
                      <div className="absolute top-6 left-6 z-10 pointer-events-none">
                        <div className="bg-black/80 backdrop-blur-md p-4 border border-aegis-border rounded border-l-4 border-l-aegis-primary">
                          <h2 className="text-[10px] font-black text-aegis-primary uppercase tracking-[0.2em] mb-1">Operational Area</h2>
                          <div className="text-xl font-display font-black text-white uppercase italic tracking-tighter">Metropolitan Grid</div>
                        </div>
                      </div>

                      <div className="absolute bottom-6 right-6 z-10 flex gap-4">
                        <button 
                          onClick={generateIncident}
                          className="bg-aegis-primary text-black font-display font-black px-6 py-2 uppercase text-[10px] tracking-widest shadow-[0_0_20px_rgba(0,209,255,0.4)] active:scale-95 transition-all"
                        >
                          Trigger Simulation
                        </button>
                      </div>
                    </div>

                    {/* Right Sidebar: AI Command */}
                    <aside className="w-96 border-l border-aegis-border bg-black/40 flex flex-col shrink-0">
                      <div className="p-6 border-b border-aegis-border flex items-center justify-between bg-black/40">
                        <div className="flex items-center gap-3">
                          <MessageSquare className="text-aegis-primary" size={20} />
                          <h2 className="text-xs font-display font-black text-white uppercase tracking-widest italic">AI Command</h2>
                        </div>
                        <div className="w-2 h-2 rounded-full bg-aegis-success animate-pulse" />
                      </div>
                      <AIAgent 
                        cityStats={cityStats} 
                        activeIncidents={incidents} 
                        onAction={(a) => {
                          if (a.type === 'triggerGridTest') {
                            generateIncident();
                            addNotification('AI_INITIATED_GRID_TEST: Analyzing city response...', 'info');
                          }
                        }} 
                      />
                    </aside>
                  </motion.div>
                )}

                {activeView === 'network' && (
                  <motion.div 
                    key="network"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full p-8 overflow-y-auto bg-[#020408]"
                  >
                    <div className="max-w-4xl mx-auto space-y-8">
                      <div className="flex items-center gap-4 py-6 border-b border-white/5">
                        <Wifi className="text-aegis-primary" size={32} />
                        <div>
                          <h2 className="text-2xl font-black tracking-widest uppercase">Network architecture</h2>
                          <p className="text-xs text-gray-500 font-mono mt-1">Operational Sector Node Synchronization Feed</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                          <div key={i} className="nasa-card p-6 tactical-border tactical-border-tl">
                            <div className="flex justify-between items-start mb-4">
                              <span className="text-[10px] font-mono text-gray-600 font-black">NODE_0{i}</span>
                              <span className="bg-aegis-success/10 text-aegis-success text-[8px] px-1.5 py-0.5 rounded font-black">STABLE</span>
                            </div>
                            <div className="space-y-4">
                              <div className="h-10 bg-black/40 rounded border border-white/5 flex items-center justify-center">
                                 <Activity size={16} className="text-aegis-primary opacity-20" />
                              </div>
                              <div className="flex justify-between text-[9px] font-mono text-gray-500">
                                <span>LATENCY</span>
                                <span className="text-white">{(Math.random() * 20).toFixed(1)} MS</span>
                              </div>
                              <div className="flex justify-between text-[9px] font-mono text-gray-500">
                                <span>BANDWIDTH</span>
                                <span className="text-white">{(Math.random() * 10).toFixed(2)} GB/S</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeView === 'intel' && (
                  <motion.div 
                    key="intel"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full p-8 overflow-y-auto bg-[#020408]"
                  >
                    <div className="max-w-4xl mx-auto space-y-8">
                       <div className="flex items-center gap-4 py-6 border-b border-white/5">
                        <Terminal className="text-aegis-primary" size={32} />
                        <div>
                          <h2 className="text-2xl font-black tracking-widest uppercase text-white">Intelligence Core</h2>
                          <p className="text-xs text-gray-500 font-mono mt-1">Cross-Sector Data Aggregation and Heuristic Analysis</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="nasa-card p-8 flex gap-8 items-center tactical-border tactical-border-tl tactical-border-br">
                            <div className="w-24 h-24 bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
                               <Shield size={32} className="text-aegis-secondary opacity-30" />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-2">
                                <h3 className="text-sm font-black uppercase text-aegis-primary">Heuristic protocol theta-0{i}</h3>
                                <span className="text-[9px] font-mono text-gray-600">UPTIME: 144.2H</span>
                              </div>
                              <p className="text-xs text-gray-400 font-mono leading-relaxed mb-4">
                                Autonomous monitoring of Sector 0{i} environmental sensors. Detecting sub-surface seismic fluctuations and atmospheric particulates.
                              </p>
                              <div className="flex gap-4">
                                <button className="px-4 py-1.5 border border-aegis-primary text-aegis-primary text-[9px] font-black uppercase hover:bg-aegis-primary hover:text-black transition-colors">Access log</button>
                                <button className="px-4 py-1.5 border border-white/10 text-gray-500 text-[9px] font-black uppercase hover:bg-white/5 transition-colors">Calibrate</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeView === 'archive' && (
                  <motion.div 
                    key="archive"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full p-8 overflow-y-auto bg-[#020408]"
                  >
                    <div className="max-w-4xl mx-auto space-y-8">
                       <div className="flex items-center gap-4 py-6 border-b border-white/5">
                        <Menu className="text-aegis-primary" size={32} />
                        <div>
                          <h2 className="text-2xl font-black tracking-widest uppercase text-white">Historical Archive</h2>
                          <p className="text-xs text-gray-500 font-mono mt-1">Deep-Storage Records of Historical Threats and Events</p>
                        </div>
                      </div>
                      <div className="nasa-card overflow-hidden">
                        <table className="w-full text-left font-mono text-[10px]">
                          <thead>
                            <tr className="border-b border-white/10 bg-black/40">
                              <th className="px-6 py-4 uppercase font-black tracking-widest text-gray-500">Event ID</th>
                              <th className="px-6 py-4 uppercase font-black tracking-widest text-gray-500">Timestamp</th>
                              <th className="px-6 py-4 uppercase font-black tracking-widest text-gray-500">Classification</th>
                              <th className="px-6 py-4 uppercase font-black tracking-widest text-gray-500">Outcome</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {Array.from({ length: 12 }).map((_, i) => (
                              <tr key={i} className="hover:bg-white/[0.02] cursor-pointer">
                                <td className="px-6 py-4 text-aegis-primary">EVT-77{i}-B</td>
                                <td className="px-6 py-4 text-gray-400">2026-05-{10+i} 14:22:1{i}</td>
                                <td className="px-6 py-4 text-white">RESCUE_OP_0{i}</td>
                                <td className="px-6 py-4">
                                  <span className="text-aegis-success text-[8px] font-black tracking-widest border border-aegis-success/20 px-2 py-0.5 rounded uppercase">Success</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Footer Bar */}
            <footer className="h-10 bg-black border-t border-aegis-border px-8 flex items-center justify-between shrink-0">
               <div className="flex items-center gap-12 text-[10px] text-gray-600 font-mono font-bold tracking-widest uppercase">
                 <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-aegis-success shadow-[0_0_8px_#00E699]"></div>
                   <span>Secure Link: OK</span>
                 </div>
                 <span>Uplink: Primary</span>
                 <div className="hidden md:block border-l border-aegis-border h-4" />
                 <span className="hidden md:block text-aegis-primary/60">Aegis Intelligence Sub-Layer V2.0</span>
               </div>
               <div className="text-[10px] text-gray-600 uppercase tracking-widest font-mono font-bold">
                  Protocol v4.2.0 (STABLE)
               </div>
             </footer>

            {/* System Notifications Overlay */}
            <div className="fixed bottom-20 left-10 z-[100] space-y-3 pointer-events-none">
              <AnimatePresence>
                {notifications.map((n) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.95 }}
                    className={`flex items-center gap-4 px-6 py-3 bg-black/90 backdrop-blur-md border rounded shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${
                      n.type === 'alert' ? 'border-aegis-alert text-aegis-alert shadow-aegis-alert/10' :
                      n.type === 'success' ? 'border-aegis-success text-aegis-success shadow-aegis-success/10' :
                      'border-aegis-border text-aegis-primary shadow-aegis-primary/10'
                    }`}
                  >
                     <div className={`w-2 h-2 rounded-full animate-pulse ${
                       n.type === 'alert' ? 'bg-aegis-alert shadow-[0_0_10px_rgba(255,59,59,0.5)]' :
                       n.type === 'success' ? 'bg-aegis-success shadow-[0_0_10px_rgba(0,230,153,0.5)]' :
                       'bg-aegis-primary shadow-[0_0_10px_rgba(0,209,255,0.5)]'
                     }`} />
                     <span className="text-xs font-mono font-black uppercase tracking-widest">{n.message}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

