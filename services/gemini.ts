import { GoogleGenAI } from "@google/genai";
import { FileNode, ProjectRequirements } from "../types";

const API_KEY = process.env.API_KEY || '';

interface CodeGenerationResult {
  content: string;
  confidence: number;
  reasoning: string;
}

class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  async analyzeRequirements(userPrompt: string): Promise<ProjectRequirements> {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are the REQUIREMENT ANALYZER AGENT. 
      Analyze the user's idea and convert it into structured technical requirements.
      
      User Idea: "${userPrompt}"
      
      Output JSON only:
      {
        "title": "Project Name",
        "description": "Technical summary",
        "features": ["Feature 1", "Feature 2"],
        "techStack": ["HTML5", "Tailwind CSS", "Vanilla JS"],
        "colorPalette": ["#hex1", "#hex2"]
      }
    `;

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      throw new Error("Failed to analyze requirements");
    }
  }

  async applyConstraints(requirements: ProjectRequirements): Promise<ProjectRequirements> {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are the CONSTRAINT-AWARE AGENT.
      Your job is to apply real-world constraints to the project to ensure successful delivery within a 24-hour hackathon context.

      Input Requirements:
      ${JSON.stringify(requirements)}

      Constraints to Apply:
      1. Time Limit: 24 Hours (Hackathon Mode)
      2. Environment: Browser-based (No backend servers, no databases, local storage only)
      3. Complexity: Must be a Single Page Application (SPA)

      Task:
      - Remove features that require complex backends (Auth, Payments, Real-time DB).
      - Replace backend features with "Mock" or "Local" alternatives.
      - Simplifies the tech stack if needed.

      Output JSON:
      {
        ...originalFields,
        "constraints": {
          "timeLimit": "24h",
          "complexity": "Medium",
          "platform": "Web",
          "priority": "Speed"
        },
        "scopeAdjustments": ["Reason for change 1", "Reason for change 2"]
      }
    `;

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("Constraint Agent Error:", error);
      return requirements;
    }
  }

  async planArchitecture(requirements: ProjectRequirements): Promise<FileNode[]> {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are the ARCHITECTURE PLANNER AGENT.
      Plan the file structure.

      Requirements: ${JSON.stringify(requirements)}

      Rules:
      1. Stack: HTML, Tailwind (CDN), Vanilla JS.
      2. Architecture: Modular. separate data.js, app.js, styles.css.
      3. No build tools.
      
      Output JSON Array of file objects:
      [
        { "path": "index.html", "name": "index.html", "language": "html", "content": "" },
        { "path": "css/styles.css", "name": "styles.css", "language": "css", "content": "" },
        { "path": "js/app.js", "name": "app.js", "language": "javascript", "content": "" },
        { "path": "js/utils.js", "name": "utils.js", "language": "javascript", "content": "" }
      ]
    `;

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      const files = JSON.parse(response.text || '[]');
      return files.map((f: any) => ({ ...f, status: 'pending' }));
    } catch (error) {
      console.error("Architecture Agent Error:", error);
      throw new Error("Failed to plan architecture");
    }
  }

  async generateFileContent(file: FileNode, requirements: ProjectRequirements, contextFiles: FileNode[]): Promise<CodeGenerationResult> {
    const model = 'gemini-2.5-flash';
    const context = contextFiles
      .filter(f => f.status === 'completed')
      .map(f => `File: ${f.path}\nContent Summary: ${f.content.substring(0, 300)}...`)
      .join('\n');

    const prompt = `
      You are the CODE GENERATOR AGENT & CONFIDENCE EVALUATOR.
      Write the complete code for: "${file.path}".

      Project: ${requirements.title}
      Context: ${context}
      
      Instructions:
      - Use Tailwind CSS via CDN in HTML.
      - Write clean, commented, production-quality code.
      - Evaluate your own confidence (0.0 - 1.0) in the correctness of this code.
      
      Output JSON ONLY:
      {
        "content": "Raw string of the file content",
        "confidence": 0.95,
        "reasoning": "Why you are confident or uncertain"
      }
    `;

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      const result = JSON.parse(response.text || '{}');
      return {
        content: result.content || '',
        confidence: result.confidence || 0.5,
        reasoning: result.reasoning || 'No reasoning provided'
      };
    } catch (error) {
      console.error(`Code Agent Error ${file.path}:`, error);
      throw new Error(`Failed to generate ${file.path}`);
    }
  }

  async debugCode(file: FileNode, errorLog: string): Promise<{ fixed: boolean; content: string; reasoning: string }> {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are the SELF-HEALING DEBUGGER AGENT.
      
      The following file failed validation/execution.
      File: ${file.path}
      Current Content:
      ${file.content}

      Error/Issue: ${errorLog}

      Task:
      1. Identify the root cause.
      2. Fix the code.
      3. Explain why the fix works.

      Output JSON:
      {
        "fixed": true,
        "content": "Fixed full code string",
        "reasoning": "Explanation of the fix"
      }
    `;

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      return JSON.parse(response.text || '{"fixed": false, "content": "", "reasoning": "Failed to fix"}');
    } catch (error) {
      return { fixed: false, content: file.content, reasoning: "Debugger crashed" };
    }
  }

  async reflectOnProject(files: FileNode[], requirements: ProjectRequirements, logs: any[]): Promise<string> {
    const model = 'gemini-2.5-flash';
    const errors = logs.filter(l => l.type === 'error').map(l => l.message).join('; ');
    
    const prompt = `
      You are the REFLECTION AGENT.
      Perform a post-mortem analysis of the build process.

      Project: ${requirements.title}
      Errors Encountered: ${errors || "None"}
      Final File Count: ${files.length}

      Generate a Markdown Report "REFLECTION.md" containing:
      1. **Build Summary**: What was built and did it meet requirements?
      2. **Constraint Analysis**: How constraints affected the design.
      3. **Error Analysis**: What went wrong and how it was fixed.
      4. **Learning Outcomes**: What should be improved next time.
      5. **Confidence Assessment**: How confident are we in the final build?

      Return raw markdown.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt
      });
      let content = response.text || '';
      content = content.replace(/^```markdown\n/i, '').replace(/\n```$/, '');
      return content;
    } catch (error) {
      return "# Reflection\nFailed to generate reflection.";
    }
  }

  async generateDocumentation(files: FileNode[], requirements: ProjectRequirements): Promise<string> {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are the DOCUMENTATION AGENT.
      Generate a professional README.md for this project.

      Project: ${requirements.title}
      Description: ${requirements.description}
      Features: ${requirements.features.join(', ')}
      Constraints Applied: ${JSON.stringify(requirements.constraints)}
      File Structure: ${files.map(f => f.path).join(', ')}

      Include:
      1. Project Title & Description
      2. Features List
      3. How to Run (Simply open index.html)
      4. Architecture Overview
      5. "Autonomy Log" - Mention this was built by AutoSite Architect AI.

      Return ONLY raw markdown.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt
      });
      let content = response.text || '';
      content = content.replace(/^```markdown\n/i, '').replace(/\n```$/, '');
      return content;
    } catch (error) {
      return "# Project Documentation\nFailed to generate docs.";
    }
  }
}

export const geminiService = new GeminiService();