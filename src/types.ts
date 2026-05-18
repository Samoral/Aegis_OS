export interface CityStats {
  weather: {
    temp: number;
    windSpeed: number;
    precipitation: string;
  };
  traffic: {
    flow: number; // 0-100
    congestionPoints: number;
  };
  airQuality: {
    index: number;
    status: 'Good' | 'Moderate' | 'Poor' | 'Hazardous';
  };
  networkLatency: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Extreme';

export interface Incident {
  id: string;
  type: string;
  description: string;
  severity: number;
  locationKey: string;
  timestamp: string;
  status: 'active' | 'contained' | 'analyzing';
  analysis?: ThreatAnalysis;
}

export interface ThreatAnalysis {
  classification: string;
  riskLevel: RiskLevel;
  responseStrategy: string;
  autonomousActions: string[];
  humanCoordination: string[];
  eta: string;
}

export interface Drone {
  id: string;
  status: 'idle' | 'en-route' | 'on-site' | 'returning';
  battery: number;
  speed: number;
  location: { x: number; y: number };
  targetIncidentId?: string;
}
