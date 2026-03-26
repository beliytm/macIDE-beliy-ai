/**
 * MODULE REGISTRY
 * @see docs/02_GPT-MODULAR.md
 */

import { Module, ModuleResult } from './base';
import { log } from '../utils/logger';

type ModuleState = 'registered' | 'initializing' | 'ready' | 'error' | 'cleaned';

interface ModuleEntry {
  module: Module;
  state: ModuleState;
  error?: Error;
}

class ModuleRegistry {
  private modules: Map<string, ModuleEntry> = new Map();
  private initOrder: string[] = [];

  register(module: Module): void {
    const name = module.getName();
    if (this.modules.has(name)) {
      const error = new Error(`Module "${name}" already registered`);
      log(error, 'registry.register(module)', { name });
      throw error;
    }
    this.modules.set(name, { module, state: 'registered' });
  }

  get<T extends Module>(name: string): T | undefined {
    return this.modules.get(name)?.module as T | undefined;
  }

  has(name: string): boolean {
    return this.modules.has(name);
  }

  async initAll(): Promise<void> {
    this.initOrder = Array.from(this.modules.keys());
    for (const name of this.initOrder) {
      const entry = this.modules.get(name);
      if (!entry) continue;
      try {
        entry.state = 'initializing';
        await entry.module.init();
        entry.state = 'ready';
      } catch (error) {
        entry.state = 'error';
        entry.error = error as Error;
        log(error as Error, `await ${name}.init()`, { name });
      }
    }
  }

  async runAll(): Promise<Map<string, ModuleResult>> {
    const results = new Map<string, ModuleResult>();
    for (const name of this.initOrder) {
      const entry = this.modules.get(name);
      if (!entry || entry.state !== 'ready') {
        results.set(name, { success: false, error: 'Module not ready' });
        continue;
      }
      try {
        results.set(name, await entry.module.execute());
      } catch (error) {
        log(error as Error, `await ${name}.execute()`, { name });
        results.set(name, { success: false, error: (error as Error).message });
      }
    }
    return results;
  }

  cleanupAll(): void {
    for (const name of [...this.initOrder].reverse()) {
      const entry = this.modules.get(name);
      if (!entry) continue;
      try {
        entry.module.cleanup();
        entry.state = 'cleaned';
      } catch (error) {
        log(error as Error, `${name}.cleanup()`, { name });
      }
    }
  }

  reset(): void {
    this.cleanupAll();
    this.modules.clear();
    this.initOrder = [];
  }
}

export const registry = new ModuleRegistry();
export { ModuleRegistry };
