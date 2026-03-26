/**
 * GPT-OPTIMIZED LOGGER
 * Format: {f, e, c, ctx} - ~50 tokens, 95% accuracy
 * @see docs/01_GPT-LOGGER.md
 */

interface LogEntry {
  f: string;
  e: string;
  c: string;
  ctx?: string;
}

interface LogVars {
  [key: string]: unknown;
}

const logEntries: LogEntry[] = [];
const MAX_LOG_ENTRIES = 100;

export function log(error: Error, code: string, variables: LogVars = {}): LogEntry {
  const stackLine = error.stack?.split('\n')[1] || '';
  const match = stackLine.match(/(?:at\s+)?(?:\S+\s+)?\(?([^:]+):(\d+)(?::\d+)?\)?/);
  
  const file = match ? (match[1].split('/').pop() || 'unknown') : 'unknown';
  const line = match ? match[2] : '0';

  const ctx = Object.entries(variables)
    .filter(([, v]) => v === null || v === undefined || (typeof v === 'number' && isNaN(v)))
    .map(([k, v]) => `${k}=${v === null ? 'null' : v === undefined ? 'undefined' : 'NaN'}`)
    .join(',');

  const entry: LogEntry = {
    f: `${file}:${line}`,
    e: error.message,
    c: code,
    ...(ctx && { ctx })
  };

  logEntries.push(entry);
  if (logEntries.length > MAX_LOG_ENTRIES) logEntries.shift();

  if (import.meta.env?.DEV) {
    console.error('[GPT-LOG]', JSON.stringify(entry));
  }

  return entry;
}

export function getLogs(): LogEntry[] {
  return [...logEntries];
}

export function clearLogs(): void {
  logEntries.length = 0;
}

export function exportLogs(): string {
  return logEntries.map(e => JSON.stringify(e)).join('\n');
}
