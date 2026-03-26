/**
 * TERMINAL MODULE
 * @see docs/02_GPT-MODULAR.md
 */

import { BaseModule, ModuleResult } from '../../core/base';
import { TerminalConfig, TerminalState, DEFAULT_TERMINAL_CONFIG } from './types';

const MODULE_NAME = 'terminal';

export class TerminalModule extends BaseModule<TerminalState, TerminalConfig> {
  private state: TerminalState = {
    isReady: false,
    history: [],
    currentLine: '',
  };

  getName(): string {
    return MODULE_NAME;
  }

  protected async onInit(): Promise<void> {
    this.config = { ...DEFAULT_TERMINAL_CONFIG, ...this.config };
    this.state.isReady = true;
  }

  async execute(): Promise<ModuleResult<TerminalState>> {
    this.ensureInitialized();
    return {
      success: true,
      data: this.state,
    };
  }

  protected onCleanup(): void {
    this.state = {
      isReady: false,
      history: [],
      currentLine: '',
    };
  }

  getDependencies(): string[] {
    return [];
  }

  getConfig(): TerminalConfig {
    return this.config || DEFAULT_TERMINAL_CONFIG;
  }

  addToHistory(input: string, output: string): void {
    this.state.history.push({
      input,
      output,
      timestamp: Date.now(),
    });
  }
}

export const terminalModule = new TerminalModule();
