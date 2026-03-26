/**
 * BASE MODULE INTERFACE
 * @see docs/02_GPT-MODULAR.md
 */

export interface ModuleResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ModuleConfig {
  [key: string]: unknown;
}

export interface Module<TResult = unknown, TConfig extends ModuleConfig = ModuleConfig> {
  getName(): string;
  init(config?: TConfig): Promise<void>;
  execute(): Promise<ModuleResult<TResult>>;
  cleanup(): void;
  getDependencies(): string[];
}

export abstract class BaseModule<TResult = unknown, TConfig extends ModuleConfig = ModuleConfig> 
  implements Module<TResult, TConfig> {
  
  protected isInitialized = false;
  protected config?: TConfig;

  abstract getName(): string;

  async init(config?: TConfig): Promise<void> {
    if (this.isInitialized) return;
    this.config = config;
    await this.onInit();
    this.isInitialized = true;
  }

  protected async onInit(): Promise<void> {}

  abstract execute(): Promise<ModuleResult<TResult>>;

  cleanup(): void {
    if (!this.isInitialized) return;
    this.onCleanup();
    this.isInitialized = false;
  }

  protected onCleanup(): void {}

  getDependencies(): string[] {
    return [];
  }

  protected ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new Error(`Module ${this.getName()} is not initialized`);
    }
  }
}
