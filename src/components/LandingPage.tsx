import { motion } from 'motion/react';
import { Shield, Zap, Globe, TrendingUp, Users, Cpu, ArrowRight, CheckCircle2, Play, Briefcase, Target, Rocket } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-aegis-bg text-aegis-text selection:bg-aegis-primary selection:text-black overflow-x-hidden">
      {/* CRT Overlay */}
      <div className="fixed inset-0 crt-overlay opacity-10 pointer-events-none z-[100]" />
      
      {/* Hero Section */}
      <section className="relative pt-20 md:pt-32 pb-12 md:pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-[500px] bg-gradient-to-b from-aegis-primary/10 to-transparent blur-[120px] -z-10" />
        
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 md:px-4 py-1.5 rounded-full border border-aegis-primary/30 bg-aegis-primary/5 text-aegis-primary text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-6 md:mb-8"
          >
            <Shield size={12} className="shrink-0" />
            Next Gen Smart City Resilience
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-8xl font-display font-black tracking-tighter uppercase leading-[0.9] sm:leading-[0.85] mb-6 md:mb-8"
          >
            AEGIS <span className="text-aegis-primary italic">OS</span><br />
            <span className="text-gray-400">INTELLIGENCE CORE</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base md:text-xl text-gray-500 max-w-2xl mx-auto font-mono mb-8 md:mb-12 leading-relaxed px-4 md:px-0"
          >
            The world's first AI-driven Tactical Operating System for smart city emergency management. Real-time threat detection, automated response, and predictive urban resilience.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6"
          >
            <button 
              onClick={onStart}
              className="w-full sm:w-auto group relative px-8 md:px-10 py-4 md:py-5 bg-aegis-primary text-black font-display font-black text-sm uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(0,209,255,0.4)]"
            >
              Initialize Command Core
              <ArrowRight className="inline-block ml-3 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#opportunity"
              className="w-full sm:w-auto px-8 md:px-10 py-4 md:py-5 border border-white/10 text-gray-400 font-display font-black text-sm uppercase tracking-widest hover:bg-white/5 transition-all text-center"
            >
              Market Strategy
            </a>
          </motion.div>
        </div>
        
        {/* Floating UI Elements Decor */}
        <div className="absolute top-1/2 left-0 w-64 h-64 border border-aegis-primary/10 rounded-full blur-3xl opacity-20 -z-10" />
        <div className="absolute bottom-0 right-0 w-96 h-96 border border-aegis-secondary/10 rounded-full blur-3xl opacity-20 -z-10" />
      </section>

      {/* Corporate Strategy / Business Case */}
      <section id="opportunity" className="py-16 md:py-24 px-4 sm:px-6 bg-black/40 border-y border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 items-center">
            <div>
              <div className="text-aegis-secondary text-[10px] md:text-xs font-black uppercase tracking-[0.3em] mb-4">The Innovation</div>
              <h2 className="text-3xl md:text-5xl font-display font-black tracking-tighter uppercase mb-6 md:mb-8 leading-tight">
                Modernizing the <span className="text-white">Emergency Infrastructure</span> 
              </h2>
              <div className="space-y-6 text-gray-500 font-mono text-xs md:text-sm leading-relaxed">
                <p>
                  Current municipal emergency systems are fragmented legacy networks. AEGIS OS unites data silos into a single, AI-orchestrated tactical environment. We transform "Respond & Recover" into "Predict & Prevent".
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 pt-4 md:pt-6 font-display font-black text-white">
                  <div className="p-4 bg-white/5 border border-white/10 rounded">
                    <div className="text-xl md:text-2xl text-aegis-primary mb-1">$450B+</div>
                    <div className="text-[9px] md:text-[10px] uppercase tracking-widest text-gray-400">TAM by 2030</div>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded">
                    <div className="text-xl md:text-2xl text-aegis-secondary mb-1">40%</div>
                    <div className="text-[9px] md:text-[10px] uppercase tracking-widest text-gray-400">Response Speedup</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: TrendingUp, title: "Scalable SaaS", desc: "Per-sector licensing for municipal governments." },
                { icon: Globe, title: "Global Reach", desc: "Designed for the world's 500+ smart city projects." },
                { icon: Briefcase, title: "B2B / B2G", desc: "Partnerships with hardware & infrastructure giants." },
                { icon: Target, title: "Precision", desc: "Micron-level accuracy in urban threat localized response." }
              ].map((item, i) => (
                <div key={i} className="p-6 md:p-8 border border-white/10 bg-white/5 group hover:border-aegis-primary/40 transition-colors">
                  <item.icon className="text-aegis-primary mb-4 shrink-0" size={28} />
                  <h3 className="text-white font-black uppercase text-xs tracking-widest mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-[10px] md:text-[11px] font-mono leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* User Guide / Walkthrough */}
      <section className="py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center mb-12 md:mb-16">
          <div className="text-aegis-primary text-[10px] md:text-xs font-black uppercase tracking-[0.3em] mb-4">Command Guide</div>
          <h2 className="text-3xl md:text-4xl font-display font-black tracking-tighter uppercase leading-tight">Operational <span className="text-white">Workflow</span></h2>
        </div>
        
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {[
            { 
              step: "01", 
              title: "Neural Boot", 
              desc: "Initialize the Intelligence Core. The AI agent syncs with the city's real-time sensor network.",
              icon: Rocket
            },
            { 
              step: "02", 
              title: "Threat Analysis", 
              desc: "Identify anomalies. Use the AI Command Center to run neural simulations on active incidents.",
              icon: Cpu
            },
            { 
              step: "03", 
              title: "Tactical Response", 
              desc: "Dispatch automated UAV units. Monitor live telemetry and contain threats before escalation.",
              icon: Zap
            }
          ].map((item, i) => (
            <div key={i} className="relative p-8 md:p-10 bg-aegis-card border border-white/5 rounded-2xl group hover:bg-aegis-primary/[0.02] transition-colors">
              <div className="absolute top-4 md:top-6 right-6 md:right-8 text-3xl md:text-4xl font-display font-black text-white/5 group-hover:text-aegis-primary/10 transition-colors">{item.step}</div>
              <item.icon className="text-aegis-primary mb-6 shrink-0" size={36} md:size={40} />
              <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-tight mb-4">{item.title}</h3>
              <p className="text-gray-500 font-mono text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Aegis Branding Section */}
      <section className="py-16 md:py-24 px-4 sm:px-6 border-t border-white/5 bg-gradient-to-b from-transparent to-aegis-primary/10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6 md:mb-8">
            <Cpu className="text-aegis-primary" size={32} md:size={40} />
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-black text-white uppercase mb-4 italic px-4">Developed by <span className="text-aegis-primary">Team Aegis</span></h2>
          <p className="text-gray-500 font-mono text-xs md:text-sm mb-10 md:mb-12 px-6">
            Engineering the future of urban safety through advanced neural systems and edge computing.
          </p>
          <div className="flex justify-center gap-8 md:gap-12">
            <div>
              <div className="text-white text-2xl md:text-3xl font-black tracking-tighter">HACKATHON</div>
              <div className="text-[9px] md:text-[10px] text-aegis-primary uppercase font-bold tracking-[0.4em]">Submission 2026</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
             <Shield className="text-aegis-primary" size={24} />
             <span className="font-display font-black text-xl tracking-tighter">AEGIS <span className="text-aegis-primary">OS</span></span>
          </div>
          <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest font-bold">
            © 2026 Team Aegis Intelligence Systems. All Protocols Operational.
          </p>
        </div>
      </footer>
    </div>
  );
}
