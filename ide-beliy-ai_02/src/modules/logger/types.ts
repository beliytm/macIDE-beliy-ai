/**
 * LOGGER MODULE TYPES
 * @see docs/01_GPT-LOGGER.md
 */

export interface LogEntry {
  f: string;      // file:line - WHERE
  e: string;      // error message - WHAT
  c: string;      // code line - WHICH
  ctx?: string;   // context - WHY
  timestamp: number;
  level: LogLevel;
}

export type LogLevel = 'error' | 'warn' | 'info';

export interface LoggerConfig {
  maxEntries: number;
  showTimestamp: boolean;
}

export const DEFAULT_LOGGER_CONFIG: LoggerConfig = {
  maxEntries: 100,
  showTimestamp: true,
};
