export enum AgentStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  CONSTRAINING = 'CONSTRAINING',
  PLANNING = 'PLANNING',
  CODING = 'CODING',
  EVALUATING = 'EVALUATING', // New: Confidence check
  EXECUTING = 'EXECUTING',
  DEBUGGING = 'DEBUGGING',
  LEARNING = 'LEARNING',     // New: Memory update
  REFLECTING = 'REFLECTING', // New: Self-reflection
  DOCUMENTING = 'DOCUMENTING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface LogEntry {
  id: string;
  timestamp: number;
  agent: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'thought' | 'reasoning' | 'learning';
}

export interface FileNode {
  path: string;
  name: string;
  content: string;
  language: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
  confidence?: number; // New: 0.0 to 1.0
}

export interface ProjectConstraints {
  timeLimit: string;
  complexity: 'Low' | 'Medium' | 'High';
  platform: 'Web' | 'Mobile';
  priority: 'Speed' | 'Quality' | 'Features';
}

export interface ProjectRequirements {
  title: string;
  description: string;
  features: string[];
  techStack: string[];
  colorPalette: string[];
  constraints?: ProjectConstraints;
  scopeAdjustments?: string[];
}

export interface FailureRecord {
  id: string;
  errorPattern: string;
  fixDescription: string;
  timestamp: number;
  occurrences: number;
}

export interface AgentState {
  status: AgentStatus;
  currentTask: string | null;
  logs: LogEntry[];
  files: FileNode[];
  requirements: ProjectRequirements | null;
  progress: number;
  memory: FailureRecord[]; // New: Runtime memory
}