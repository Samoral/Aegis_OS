import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

// Function declarations for AI Agent tools
const triggerGridTestFunction: FunctionDeclaration = {
  name: "triggerGridTest",
  description: "Triggers an urban emergency simulation (Grid Test) to evaluate city systems response. Use this when the user asks to start a test, trigger a grid test, or simulate an emergency.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      reason: {
        type: Type.STRING,
        description: "Reason or specific context for the test if provided by the user."
      }
    }
  }
};

// Shared AI client getter for lazy initialization and error resilience
let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      console.warn('[SYSTEM] Gemini API key missing or default. AI features will use local fallbacks.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Logging middleware
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'operational', timestamp: new Date().toISOString() });
  });

  // Fallback data generators
  const getFallbackAnalysis = (incident: any) => ({
    classification: "SIGMA-THREAT-L0",
    riskLevel: incident.severity > 7 ? "High" : "Medium",
    responseStrategy: "LOCAL_FALLBACK: API Quota exceeded. Executing standard protocol for " + (incident.incidentType || 'Unknown') + ". Automated response triggered based on severity " + (incident.severity || '0') + ".",
    autonomousActions: ["Activate sector surveillance", "Pre-position medical UAVs", "Establish perimeter lock"],
    humanCoordination: ["Notify sector marshals", "Awaiting official OS uplink"],
    eta: "4-6 minutes"
  });

  const getFallbackEvent = () => {
    const types = ["Fire", "Explosion", "Structural Collapse", "Medical Emergency"];
    const type = types[Math.floor(Math.random() * types.length)];
    const sectors = ["A", "B", "C", "D"];
    return {
      type,
      description: "SIMULATED_DATA: " + type + " reported in autonomous sector. Visual confirmation pending.",
      severity: 5 + Math.floor(Math.random() * 5),
      locationKey: `Sector-${sectors[Math.floor(Math.random() * sectors.length)]}-${Math.floor(Math.random() * 10)}`
    };
  };

  // Helper to check for connectivity, quota, or authentication issues
  const isAIConnectionError = (error: any) => {
    const msg = error.message?.toLowerCase() || '';
    const status = error.status || error.code || '';
    const statusStr = String(status).toLowerCase();
    
    return status === 429 || 
           status === 503 ||
           status === 400 || // Often used for invalid/expired keys
           statusStr.includes('429') || 
           statusStr.includes('503') ||
           statusStr.includes('400') ||
           statusStr.includes('authentication') ||
           statusStr.includes('invalid_argument') ||
           statusStr.includes('api_key_invalid') ||
           msg.includes('expired') || 
           msg.includes('renew') ||
           msg.includes('invalid') || 
           msg.includes('quota') ||
           msg.includes('rate limit') ||
           msg.includes('overloaded');
  };

  // API Route definitions...
  // (Adding a small delay helper for simulation robustness)
  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // AI-powered threat analysis endpoint
  app.post('/api/analyze-threat', async (req, res) => {
    console.log('> Received Threat Analysis Request');
    try {
      const { incident, cityStats } = req.body;
      const { incidentType, description, severity } = incident;
      
      const prompt = `Analyze the following urban emergency considering the current city conditions.
        
        CITY SENSORS:
        - Weather: ${cityStats.weather.temp}°C, ${cityStats.weather.windSpeed}km/h wind, ${cityStats.weather.precipitation}
        - Traffic: ${cityStats.traffic.flow}% flow, ${cityStats.traffic.congestionPoints} active congestion points
        - Air Quality: AQI ${cityStats.airQuality.index} (${cityStats.airQuality.status})

        INCIDENT:
        - Type: ${incidentType}
        - Description: ${description}
        - Severity: ${severity}/10
        
        Provide the response in JSON format according to the schema.`;
      
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              classification: { type: Type.STRING },
              riskLevel: { type: Type.STRING },
              responseStrategy: { type: Type.STRING },
              autonomousActions: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              humanCoordination: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              eta: { type: Type.STRING }
            },
            required: ["classification", "riskLevel", "responseStrategy", "autonomousActions", "humanCoordination", "eta"]
          }
        }
      });
 
      const text = response.text || '{}';
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      res.json(JSON.parse(cleanJson));
    } catch (error: any) {
      if (isAIConnectionError(error)) {
        console.warn('Threat Analysis: AI Uplink saturated or key issue. Triggering local fallback.');
      } else {
        console.error('Threat Analysis Error:', error);
      }
      return res.json(getFallbackAnalysis(req.body.incident));
    }
  });

  // AI Agent Chat Endpoint
  app.post('/api/ai-agent/chat', async (req, res) => {
    try {
      const { message, history, cityStats, activeIncidents } = req.body;
      
      // Check for missing key and handle gracefully
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
        return res.json({ content: "[LINK_OFFLINE] Neural uplink rejected. Please ensure your GEMINI_API_KEY is correctly configured in the OS Secrets panel (Settings > Secrets)." });
      }

      // Formatting context for the agent
      const context = `You are a helpful smart city assistant for the AEGIS OS. Your job is to keep citizens informed and safe.
      Current City State:
      - Weather: ${cityStats.weather.temp}°C, ${cityStats.weather.precipitation}
      - Traffic: ${cityStats.traffic.flow}% flow
      - Air Quality: ${cityStats.airQuality.status}
      
      Active Incidents: ${activeIncidents.length > 0 ? activeIncidents.map((i: any) => i.type).join(', ') : 'Everything is currently calm and no major issues are reported.'}
      
      Operational Directive:
      Speak in a friendly, clear, and natural way that a regular person would easily understand. Avoid using complex technical jargon, military terms, or "robotic" language. 
      Be helpful, reassuring, and direct. Your goal is to make the city's complex systems feel manageable and simple for everyone. Do not use conversational filler, but maintain a warm and professional tone.`;

      // Map history to the format required by the SDK
      const chatHistory = history.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const ai = getAI();
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        history: chatHistory,
        config: {
          systemInstruction: context,
          tools: [{ functionDeclarations: [triggerGridTestFunction] }]
        }
      });

      const response = await chat.sendMessage({ message });
      
      const actions: any[] = [];
      if (response.functionCalls) {
        for (const call of response.functionCalls) {
          if (call.name === 'triggerGridTest') {
            actions.push({ type: 'triggerGridTest', args: call.args });
          }
        }
      }

      res.json({ 
        content: response.text || (actions.length > 0 ? "Executing requested system commands..." : ""), 
        actions 
      });
    } catch (error: any) {
      if (isAIConnectionError(error)) {
        console.warn('AI Agent: AI Uplink issue (Quota/Auth). Operating in restricted mode.');
        return res.json({ 
          content: "[UPLINK_FAILURE] Neural bandwidth unavailable or API key expired. AEGIS Core has entered autonomic fail-safe mode. (Please update your GEMINI_API_KEY in Settings > Secrets to restore full intelligence commands.)" 
        });
      }
      console.error('AI Agent Error:', error);
      res.status(500).json({ error: 'Core communication failure' });
    }
  });

  // Sensor Data Generator
  app.get('/api/sensors/city-state', (req, res) => {
    const time = new Date().getHours();
    const isPeakTraffic = (time > 7 && time < 10) || (time > 16 && time < 19);
    
    res.json({
      weather: {
        temp: 18 + Math.random() * 10,
        windSpeed: 5 + Math.random() * 30,
        precipitation: Math.random() > 0.8 ? 'Rain' : 'Clear'
      },
      traffic: {
        flow: isPeakTraffic ? 40 + Math.random() * 20 : 80 + Math.random() * 20,
        congestionPoints: isPeakTraffic ? 2 + Math.floor(Math.random() * 5) : Math.floor(Math.random() * 2)
      },
      airQuality: {
        index: 30 + Math.random() * 70,
        status: Math.random() > 0.7 ? 'Moderate' : 'Good'
      }
    });
  });

  // Mock simulation event generator endpoint
  app.get('/api/simulation/random-event', async (req, res) => {
    try {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate a random urban emergency scenario for a smart city simulation. It should be one of: Fire, Explosion, Structural Collapse, or Medical Emergency. Include a 2-sentence description and a severity level from 1 to 10.",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              description: { type: Type.STRING },
              severity: { type: Type.NUMBER },
              locationKey: { type: Type.STRING, description: "A coordinate key like 'Sector-A-7'" }
            },
            required: ["type", "description", "severity", "locationKey"]
          }
        }
      });
      const text = response.text || '{}';
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      res.json(JSON.parse(cleanJson));
    } catch (error: any) {
      if (isAIConnectionError(error)) {
        console.warn('Simulation Event: AI Uplink issue. Triggering local fallback.');
      } else {
        console.error('Simulation Event Error:', error);
      }
      return res.json(getFallbackEvent());
    }
  });

  // Catch-all for undefined API routes
  app.all('/api/*', (req, res) => {
    res.status(404).json({ error: `API endpoint NOT_FOUND: ${req.method} ${req.url}` });
  });

  // Start listening immediately so the port is open for API calls
  app.listen(PORT, '0.0.0.0', () => {
    const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
    console.log(`[SYSTEM] Aegis OS Intelligence Core: ${hasKey ? 'NEURAL_LINK_ESTABLISHED' : 'LOCAL_ISLAND_MODE'}`);
    console.log(`[SYSTEM] Backend listening on http://0.0.0.0:${PORT}`);
  });

  if (process.env.NODE_ENV !== 'production') {
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      // Important: Vite middlewares should be added AFTER API routes but BEFORE any catch-alls
      // Since our catch-all is at line 285, we insert it before that if possible, but here 
      // we are already after the API routes.
      app.use(vite.middlewares);
      console.log('[SYSTEM] Vite Middleware Integrated');
    } catch (e) {
      console.error('[SYSTEM] Vite Initialization Failed:', e);
    }
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

startServer();
