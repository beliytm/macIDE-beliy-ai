/**
 * SHARED TYPES
 * @see docs/00_GPT-RULES.md
 */

export interface Result<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export type AsyncState = 'idle' | 'loading' | 'success' | 'error';

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
