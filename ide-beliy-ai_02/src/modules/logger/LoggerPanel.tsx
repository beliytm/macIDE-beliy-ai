/**
 * LOGGER PANEL COMPONENT
 * Терминальный вид логов для удобного копирования GPT
 * @see docs/01_GPT-LOGGER.md
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { getLogs, clearLogs, subscribeToLogs, LogEntry } from '../../utils/logger';
import './logger.css';

interface LoggerPanelProps {
  onLogCount?: (count: number) => void;
}

export const LoggerPanel: React.FC<LoggerPanelProps> = ({ onLogCount }) => {
  // 1. State
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [copied, setCopied] = useState(false);

  // 2. Refs
  const contentRef = useRef<HTMLDivElement>(null);

  // 3. Effects
  useEffect(() => {
    setLogs(getLogs());

    const unsubscribe = subscribeToLogs((newLogs) => {
      setLogs([...newLogs]);
      onLogCount?.(newLogs.length);
    });

    return () => unsubscribe();
  }, [onLogCount]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [logs]);

  // 4. Handlers
  const handleClear = useCallback(() => {
    clearLogs();
    setLogs([]);
    onLogCount?.(0);
  }, [onLogCount]);

  const handleCopyAll = useCallback(async () => {
    const logsText = logs
      .map(log => JSON.stringify({ f: log.f, e: log.e, c: log.c, ...(log.ctx && { ctx: log.ctx }) }))
      .join('\n');
    
    try {
      await navigator.clipboard.writeText(logsText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback для старых браузеров
      const textarea = document.createElement('textarea');
      textarea.value = logsText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [logs]);

  const formatLogLine = (log: LogEntry): string => {
    const base = { f: log.f, e: log.e, c: log.c };
    if (log.ctx) {
      return JSON.stringify({ ...base, ctx: log.ctx });
    }
    return JSON.stringify(base);
  };

  const getLevelPrefix = (level: string): string => {
    switch (level) {
      case 'error': return '[ERROR]';
      case 'warn': return '[WARN] ';
      case 'info': return '[INFO] ';
      default: return '[LOG]  ';
    }
  };

  // 5. Render
  return (
    <div className="logger-panel">
      <div className="logger-toolbar">
        <div className="logger-info">
          <span className="logger-info__count">{logs.length} logs</span>
          <span className="logger-info__hint">GPT-LOGGER format: {'{f, e, c, ctx}'}</span>
        </div>
        <div className="logger-actions">
          <button 
            className={`logger-btn ${copied ? 'logger-btn--success' : ''}`} 
            onClick={handleCopyAll} 
            title="Copy all logs"
            disabled={logs.length === 0}
          >
            {copied ? 'Copied!' : 'Copy All'}
          </button>
          <button 
            className="logger-btn" 
            onClick={handleClear} 
            title="Clear logs"
            disabled={logs.length === 0}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="logger-terminal" ref={contentRef}>
        {logs.length === 0 ? (
          <div className="logger-terminal__empty">
            <span className="logger-terminal__prompt">$</span> No logs yet. Errors will appear here in GPT-friendly format.
          </div>
        ) : (
          <div className="logger-terminal__output">
            {logs.map((log, index) => (
              <div 
                key={`${log.timestamp}-${index}`}
                className={`logger-terminal__line logger-terminal__line--${log.level}`}
              >
                <span className="logger-terminal__prefix">{getLevelPrefix(log.level)}</span>
                <span className="logger-terminal__json">{formatLogLine(log)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoggerPanel;
