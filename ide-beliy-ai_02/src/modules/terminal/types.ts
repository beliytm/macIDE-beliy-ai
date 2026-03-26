/**
 * TERMINAL MODULE TYPES
 */

export interface TerminalConfig {
  fontSize: number;
  fontFamily: string;
  cursorBlink: boolean;
  theme: TerminalTheme;
}

export interface TerminalTheme {
  background: string;
  foreground: string;
  cursor: string;
  cursorAccent: string;
  selection: string;
}

export interface TerminalCommand {
  input: string;
  output: string;
  timestamp: number;
}

export interface TerminalState {
  isReady: boolean;
  history: TerminalCommand[];
  currentLine: string;
}

export const DEFAULT_TERMINAL_CONFIG: TerminalConfig = {
  fontSize: 12,
  fontFamily: 'Menlo, Monaco, "Courier New", monospace',
  cursorBlink: true,
  theme: {
    background: '#1e1e1e',
    foreground: '#cccccc',
    cursor: '#cccccc',
    cursorAccent: '#1e1e1e',
    selection: 'rgba(255, 255, 255, 0.2)',
  },
};
