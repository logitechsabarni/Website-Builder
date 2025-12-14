import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal as TerminalIcon, CheckCircle2, AlertTriangle, XCircle, Info, BrainCircuit, Lightbulb, BookOpen, Activity } from 'lucide-react';

interface TerminalProps {
  logs: LogEntry[];
}

const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'thought': return <BrainCircuit className="w-4 h-4 text-purple-400" />;
      case 'reasoning': return <Lightbulb className="w-4 h-4 text-amber-400" />;
      case 'learning': return <BookOpen className="w-4 h-4 text-cyan-400" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  const getAgentColor = (agent: string) => {
    if (agent.includes('System')) return 'text-gray-400';
    if (agent.includes('Requirement')) return 'text-indigo-400';
    if (agent.includes('Constraint')) return 'text-amber-500';
    if (agent.includes('Planner')) return 'text-cyan-400';
    if (agent.includes('Coder')) return 'text-emerald-400';
    if (agent.includes('Confidence')) return 'text-pink-400';
    if (agent.includes('Executor')) return 'text-blue-400';
    if (agent.includes('Debugger')) return 'text-rose-500';
    if (agent.includes('Memory')) return 'text-cyan-400';
    if (agent.includes('Reflection')) return 'text-purple-300';
    if (agent.includes('Docs')) return 'text-purple-400';
    return 'text-gray-300';
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0c0e] border border-gray-800 rounded-lg overflow-hidden font-mono text-sm shadow-xl">
      <div className="flex items-center justify-between px-4 py-2 bg-[#18181b] border-b border-gray-800">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-gray-400" />
          <span className="text-gray-400 font-medium">Agent Neural Logs</span>
        </div>
        <div className="flex gap-2 items-center">
            <span className="flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-xs text-gray-500 uppercase">Live</span>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 p-4 overflow-y-auto space-y-3"
      >
        {logs.length === 0 && (
          <div className="text-gray-600 italic">
            > System Standby.<br/>
            > Neural Links Active.<br/>
            > Waiting for mission objectives...
          </div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-fade-in group">
            <span className="text-gray-600 shrink-0 select-none text-xs mt-0.5 w-16 text-right">
              {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
            </span>
            <div className="flex gap-2 items-start w-full">
              <span className="mt-0.5 shrink-0">{getIcon(log.type)}</span>
              <div className="flex-1 min-w-0">
                <span className={`font-bold text-xs uppercase tracking-wider mr-2 select-none ${getAgentColor(log.agent)}`}>
                  [{log.agent}]
                </span>
                <span className={`${
                  log.type === 'reasoning' ? 'text-amber-200/80 italic' :
                  log.type === 'thought' ? 'text-purple-300/80' : 
                  log.type === 'learning' ? 'text-cyan-300/90' :
                  'text-gray-300'
                } break-words whitespace-pre-wrap`}>
                  {log.message}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Terminal;
