import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, Bot, ChevronDown, Terminal } from 'lucide-react';
import { ChatMessage, CityStats, Incident } from '../types';

interface AIAgentProps {
  cityStats: CityStats;
  activeIncidents: Incident[];
  onAction?: (action: { type: string; args?: any }) => void;
}

export default function AIAgent({ cityStats, activeIncidents, onAction }: AIAgentProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'assistant', 
      content: 'Intel Core: Aegis Uplink Active. Monitoring sectors 01-14. Standing by for command.',
      timestamp: new Date().toISOString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai-agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          history: messages,
          cityStats,
          activeIncidents
        })
      });
      
      const data = await res.json();
      
      if (data.actions && data.actions.length > 0 && onAction) {
        data.actions.forEach((action: any) => onAction(action));
      }
      
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: data.content || "Neural Link: Command acknowledged but returned null response.",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: "Neural link offline. Re-establishing connection protocols...",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] p-4 rounded text-xs leading-relaxed font-mono ${
              msg.role === 'user' 
                ? 'bg-aegis-primary/10 border border-aegis-primary/30 text-aegis-primary' 
                : 'bg-white/5 border border-white/10 text-gray-400'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 p-4 rounded flex gap-2">
              <span className="w-1.5 h-1.5 bg-aegis-primary rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-aegis-primary rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-aegis-primary rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-aegis-border bg-black/40">
        <div className="flex gap-4">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="TYPE COMMAND..."
            className="flex-1 bg-black/80 border border-aegis-border rounded px-4 py-3 text-xs font-mono focus:outline-none focus:border-aegis-primary/50 transition-colors text-white placeholder:text-gray-700"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="px-6 bg-aegis-primary text-black font-display font-black rounded hover:brightness-110 disabled:opacity-50 transition-all uppercase text-[10px] tracking-widest shadow-[0_0_15px_rgba(0,209,255,0.4)]"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
