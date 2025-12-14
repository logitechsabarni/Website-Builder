import React, { useState, useEffect } from 'react';
import { useAgentOrchestrator } from './services/orchestrator';
import Terminal from './components/Terminal';
import FileExplorer from './components/FileExplorer';
import PreviewFrame from './components/PreviewFrame';
import { AgentStatus } from './types';
import { 
  Play, 
  RotateCcw, 
  Code2, 
  Layout, 
  MonitorPlay,
  Bot,
  Sparkles,
  ChevronRight
} from 'lucide-react';

const App: React.FC = () => {
  const { state, startProject, reset } = useAgentOrchestrator();
  const [prompt, setPrompt] = useState('Create a modern landing page for a cyberpunk coffee shop called "Neon Brew". It should have a dark theme, a menu section, and a contact form.');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('code');

  // Auto-select first file when available
  useEffect(() => {
    if (!selectedFile && state.files.length > 0) {
      setSelectedFile(state.files[0].path);
    }
  }, [state.files, selectedFile]);

  const handleStart = () => {
    if (!prompt.trim()) return;
    startProject(prompt);
    setActiveTab('code');
  };

  const getStatusColor = (status: AgentStatus) => {
    switch (status) {
      case AgentStatus.IDLE: return 'bg-gray-500';
      case AgentStatus.COMPLETED: return 'bg-green-500';
      case AgentStatus.ERROR: return 'bg-red-500';
      default: return 'bg-blue-500 animate-pulse';
    }
  };

  const getActiveFileContent = () => {
    return state.files.find(f => f.path === selectedFile)?.content || '// Select a file to view code';
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-gray-200 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-gray-800 bg-[#0c0c0e] flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/10 rounded-lg border border-blue-500/20">
            <Bot className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              AutoSite Architect
              <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">Beta</span>
            </h1>
            <p className="text-xs text-gray-500">Autonomous Web Development Agent System</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-900 rounded-full border border-gray-800">
            <div className={`w-2 h-2 rounded-full ${getStatusColor(state.status)}`}></div>
            <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
              {state.status.replace('_', ' ')}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar: Controls & Logs */}
        <div className="w-[400px] flex flex-col border-r border-gray-800 bg-[#0c0c0e]">
          {/* Input Section */}
          <div className="p-6 border-b border-gray-800 space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Project Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={state.status !== AgentStatus.IDLE && state.status !== AgentStatus.COMPLETED && state.status !== AgentStatus.ERROR}
                className="w-full h-32 bg-[#18181b] border border-gray-700 rounded-lg p-3 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none placeholder-gray-600 transition-colors"
                placeholder="Describe the website you want to build..."
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleStart}
                disabled={state.status !== AgentStatus.IDLE && state.status !== AgentStatus.COMPLETED && state.status !== AgentStatus.ERROR}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  state.status !== AgentStatus.IDLE && state.status !== AgentStatus.COMPLETED && state.status !== AgentStatus.ERROR
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                }`}
              >
                {state.status === AgentStatus.IDLE || state.status === AgentStatus.COMPLETED || state.status === AgentStatus.ERROR ? (
                  <>
                    <Play className="w-4 h-4" />
                    Start Build Agent
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    Building...
                  </>
                )}
              </button>
              
              {(state.status === AgentStatus.COMPLETED || state.status === AgentStatus.ERROR) && (
                <button
                  onClick={reset}
                  className="px-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg border border-gray-700 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Progress Section */}
          {(state.status !== AgentStatus.IDLE) && (
            <div className="px-6 py-4 border-b border-gray-800 bg-gray-900/30">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">Task Progress</span>
                <span className="text-blue-400 font-mono">{Math.round(state.progress)}%</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-500 ease-out"
                  style={{ width: `${state.progress}%` }}
                ></div>
              </div>
              <p className="mt-2 text-xs text-gray-500 truncate flex items-center gap-1.5">
                <ChevronRight className="w-3 h-3 text-blue-500" />
                {state.currentTask}
              </p>
            </div>
          )}

          {/* Terminal / Logs */}
          <div className="flex-1 p-4 overflow-hidden flex flex-col min-h-0">
             <Terminal logs={state.logs} />
          </div>
        </div>

        {/* Right Content: Workspace */}
        <div className="flex-1 flex flex-col bg-[#121214]">
          {/* Tabs */}
          <div className="h-12 border-b border-gray-800 flex items-center px-4 bg-[#0c0c0e]">
             <button
               onClick={() => setActiveTab('code')}
               className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors mr-2 ${
                 activeTab === 'code' 
                   ? 'bg-gray-800 text-white' 
                   : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
               }`}
             >
               <Code2 className="w-4 h-4" />
               Code Editor
             </button>
             <button
               onClick={() => setActiveTab('preview')}
               className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                 activeTab === 'preview' 
                   ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                   : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
               }`}
             >
               <MonitorPlay className="w-4 h-4" />
               Live Preview
             </button>
          </div>

          {/* Workspace Content */}
          <div className="flex-1 flex overflow-hidden">
            {activeTab === 'code' ? (
              <>
                <div className="w-64 border-r border-gray-800 bg-[#0c0c0e]">
                  <FileExplorer 
                    files={state.files} 
                    selectedFile={selectedFile} 
                    onSelectFile={setSelectedFile} 
                  />
                </div>
                <div className="flex-1 bg-[#0c0c0e] flex flex-col">
                  {/* Filename Header */}
                  {selectedFile && (
                    <div className="px-4 py-2 bg-[#121214] border-b border-gray-800 text-xs text-gray-400 font-mono">
                      {selectedFile}
                    </div>
                  )}
                  {/* Code Area */}
                  <div className="flex-1 overflow-auto p-4 custom-scrollbar">
                    <pre className="font-mono text-sm text-gray-300 leading-relaxed">
                      <code>{getActiveFileContent()}</code>
                    </pre>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 p-8 bg-[#18181b] flex flex-col items-center justify-center">
                 <div className="w-full h-full max-w-6xl shadow-2xl rounded-lg overflow-hidden border border-gray-700">
                    <PreviewFrame files={state.files} refreshTrigger={state.status === AgentStatus.COMPLETED ? 1 : 0} />
                 </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
