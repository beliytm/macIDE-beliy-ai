/**
 * APPLICATION CONFIGURATION
 * @see docs/00_GPT-RULES.md
 */

export const APP_CONFIG = {
  APP_NAME: 'IDE Beliy AI',
  APP_VERSION: '0.1.0',
  PLATFORM: 'macOS',
} as const;

export const UI_CONFIG = {
  MIN_WINDOW_WIDTH: 800,
  MIN_WINDOW_HEIGHT: 600,
} as const;

export const LOG_CONFIG = {
  MAX_LOG_ENTRIES: 100,
} as const;
