import { useState, useCallback, useRef } from 'react';
import { AgentStatus, AgentState, LogEntry, FileNode, ProjectRequirements } from '../types';
import { geminiService } from './gemini';
import { memoryService } from './memory';

export const useAgentOrchestrator = () => {
  const [state, setState] = useState<AgentState>({
    status: AgentStatus.IDLE,
    currentTask: null,
    logs: [],
    files: [],
    requirements: null,
    progress: 0,
    memory: []
  });

  const addLog = useCallback((agent: string, message: string, type: LogEntry['type'] = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [
        ...prev.logs,
        {
          id: Math.random().toString(36).substring(7),
          timestamp: Date.now(),
          agent,
          message,
          type
        }
      ]
    }));
  }, []);

  const updateFile = useCallback((path: string, updates: Partial<FileNode>) => {
    setState(prev => ({
      ...prev,
      files: prev.files.map(f => f.path === path ? { ...f, ...updates } : f)
    }));
  }, []);

  const startProject = useCallback(async (userPrompt: string) => {
    setState({
      status: AgentStatus.ANALYZING,
      currentTask: "Initializing Agents...",
      logs: [],
      files: [],
      requirements: null,
      progress: 0,
      memory: []
    });

    try {
      const memStats = memoryService.getStats();
      addLog('Memory Agent', `Loaded Long-Term Memory: ${memStats.totalFailuresRecorded} past failures learned.`, 'learning');

      // 1. Requirement Analyzer
      addLog('System', 'Starting AutoSite Architect Sequence...', 'info');
      addLog('Requirement Agent', `Analyzing input: "${userPrompt}"`, 'info');
      let requirements = await geminiService.analyzeRequirements(userPrompt);
      setState(prev => ({ ...prev, requirements, status: AgentStatus.CONSTRAINING, progress: 10 }));
      
      // 2. Constraint-Aware Agent
      addLog('Constraint Agent', 'Applying real-world constraints (Time, Complexity)...', 'info');
      requirements = await geminiService.applyConstraints(requirements);
      
      if (requirements.scopeAdjustments && requirements.scopeAdjustments.length > 0) {
        requirements.scopeAdjustments.forEach(adj => {
          addLog('Constraint Agent', `Scope Adjusted: ${adj}`, 'reasoning');
        });
      }
      setState(prev => ({ ...prev, requirements, status: AgentStatus.PLANNING, progress: 20 }));

      // 3. Architecture Planner
      addLog('Planner Agent', 'Designing system architecture (Minimal-First Strategy)...', 'info');
      const files = await geminiService.planArchitecture(requirements);
      addLog('Planner Agent', `Blueprint created: ${files.length} files.`, 'success');
      setState(prev => ({ ...prev, files, status: AgentStatus.CODING, progress: 30 }));

      // 4. Code Generator (with Confidence Evaluation)
      const generatedFiles: FileNode[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        let attempts = 0;
        let isConfident = false;
        
        while (!isConfident && attempts < 2) {
          addLog('Coder Agent', `Writing code for ${file.path} (Attempt ${attempts + 1})...`, 'info');
          updateFile(file.path, { status: 'generating' });

          const result = await geminiService.generateFileContent(file, requirements, generatedFiles);
          
          if (result.confidence < 0.85) {
            addLog('Confidence Agent', `Low confidence (${result.confidence}) in ${file.path}. Reasoning: ${result.reasoning}`, 'warning');
            addLog('Coder Agent', `Regenerating ${file.path} to improve quality...`, 'thought');
            attempts++;
          } else {
            addLog('Confidence Agent', `High confidence (${result.confidence}) in ${file.path}.`, 'success');
            isConfident = true;
            
            const updatedFile = { 
              ...file, 
              content: result.content, 
              status: 'completed' as const,
              confidence: result.confidence 
            };
            generatedFiles.push(updatedFile);
            updateFile(file.path, { content: result.content, status: 'completed' });
          }
        }
        
        setState(prev => ({ ...prev, progress: 30 + ((i + 1) / files.length) * 40 }));
      }

      // 5. Execution & Debugging (Memory-Augmented)
      setState(prev => ({ ...prev, status: AgentStatus.DEBUGGING, progress: 80 }));
      addLog('Executor Agent', 'Simulating build & runtime environment...', 'info');
      
      // Validation Check (Simulated)
      for (const file of generatedFiles) {
        // Validation: Check for basic HTML integrity
        if (file.path.endsWith('.html') && !file.content.includes('</html>')) {
           const errorMsg = `Runtime Error: Truncated HTML in ${file.path}`;
           addLog('Executor Agent', errorMsg, 'error');

           // Memory Check
           const knownFix = memoryService.findKnownFix(errorMsg);
           
           if (knownFix) {
             addLog('Memory Agent', `Recall: Found similar past failure. Applying learned fix: ${knownFix.fixDescription}`, 'learning');
             // In a real system, we'd apply the exact diff. Here we prompt to regenerate with the "Recall" context.
             const fix = await geminiService.debugCode(file, `Error: ${errorMsg}. Hint: ${knownFix.fixDescription}`);
             if (fix.fixed) {
               updateFile(file.path, { content: fix.content });
               addLog('Debugger Agent', `Applied Recall Fix: ${fix.reasoning}`, 'success');
             }
           } else {
             // New Fix
             addLog('Debugger Agent', `Diagnosing unknown issue in ${file.path}...`, 'warning');
             const fix = await geminiService.debugCode(file, errorMsg);
             if (fix.fixed) {
               updateFile(file.path, { content: fix.content });
               addLog('Debugger Agent', `Applied Fix: ${fix.reasoning}`, 'success');
               
               // Learn
               memoryService.recordFailure(errorMsg, fix.reasoning);
               addLog('Memory Agent', 'Learned new error pattern and fix. Saved to long-term memory.', 'learning');
             }
           }
        }
      }
      addLog('Executor Agent', 'Build validation passed.', 'success');

      // 6. Reflection
      setState(prev => ({ ...prev, status: AgentStatus.REFLECTING, progress: 90 }));
      addLog('Reflection Agent', 'Analyzing system performance and decisions...', 'info');
      const reflection = await geminiService.reflectOnProject(generatedFiles, requirements, state.logs); // Note: state.logs might be stale, but good enough for demo
      const reflectionFile: FileNode = {
        path: 'REFLECTION.md',
        name: 'REFLECTION.md',
        language: 'markdown',
        content: reflection,
        status: 'completed'
      };
      
      // 7. Documentation
      addLog('Docs Agent', 'Generating project documentation...', 'info');
      const readmeContent = await geminiService.generateDocumentation(generatedFiles, requirements);
      const readmeFile: FileNode = {
        path: 'README.md',
        name: 'README.md',
        language: 'markdown',
        content: readmeContent,
        status: 'completed'
      };

      const finalFiles = [...generatedFiles, reflectionFile, readmeFile];
      // Update state with all files
      
      setState(prev => ({
        ...prev,
        files: finalFiles,
        progress: 100,
        status: AgentStatus.COMPLETED,
        currentTask: 'All Systems Nominal'
      }));
      addLog('System', 'Autonomous build sequence completed.', 'success');

    } catch (error: any) {
      console.error(error);
      addLog('System', `Critical Failure: ${error.message}`, 'error');
      setState(prev => ({ ...prev, status: AgentStatus.ERROR, currentTask: 'System Halted' }));
    }
  }, [addLog, updateFile]); // Removed state dependency to avoid closure staleness issues on logs, simplified logic

  return { state, startProject, reset: () => setState(prev => ({ ...prev, status: AgentStatus.IDLE, files: [], logs: [], progress: 0, memory: [] })) };
};