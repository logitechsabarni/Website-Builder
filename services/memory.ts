import { FailureRecord } from '../types';

const MEMORY_KEY = 'autosite_failure_memory';

class MemoryService {
  private memory: FailureRecord[];

  constructor() {
    this.memory = this.loadMemory();
  }

  private loadMemory(): FailureRecord[] {
    try {
      const stored = localStorage.getItem(MEMORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.warn('Failed to load memory', e);
      return [];
    }
  }

  private saveMemory() {
    try {
      localStorage.setItem(MEMORY_KEY, JSON.stringify(this.memory));
    } catch (e) {
      console.warn('Failed to save memory', e);
    }
  }

  public findKnownFix(errorDescription: string): FailureRecord | null {
    // Simple semantic similarity check (placeholder for vector search)
    const normalizedError = errorDescription.toLowerCase();
    return this.memory.find(record => 
      normalizedError.includes(record.errorPattern.toLowerCase()) || 
      record.errorPattern.toLowerCase().includes(normalizedError)
    ) || null;
  }

  public recordFailure(errorPattern: string, fixDescription: string) {
    const existing = this.findKnownFix(errorPattern);
    if (existing) {
      existing.occurrences++;
      existing.timestamp = Date.now();
    } else {
      this.memory.push({
        id: Math.random().toString(36).substring(7),
        errorPattern,
        fixDescription,
        timestamp: Date.now(),
        occurrences: 1
      });
    }
    this.saveMemory();
  }

  public getStats() {
    return {
      totalFailuresRecorded: this.memory.length,
      totalFixesApplied: this.memory.reduce((acc, curr) => acc + curr.occurrences, 0)
    };
  }
}

export const memoryService = new MemoryService();