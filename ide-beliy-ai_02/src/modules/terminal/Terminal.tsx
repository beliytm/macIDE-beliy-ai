/**
 * TERMINAL COMPONENT
 * Встроенный терминал для редактора с реальным shell
 */

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { invoke } from '@tauri-apps/api/tauri';
import '@xterm/xterm/css/xterm.css';
import './terminal.css';
import { terminalModule } from './module';
import { log } from '../../utils/logger';

const WELCOME_MESSAGE = 'IDE Terminal v0.1.0\r\nReal shell enabled.\r\n\r\n';

interface TerminalProps {
  onCommand?: (command: string) => void;
}

// Проверка запущено ли в Tauri
const isTauri = () => {
  return typeof window !== 'undefined' && '__TAURI__' in window;
};

export const Terminal: React.FC<TerminalProps> = ({ onCommand }) => {
  // 1. State
  const [currentDir, setCurrentDir] = useState('~');

  // 2. Refs
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const currentLineRef = useRef<string>('');
  const isProcessingRef = useRef<boolean>(false);

  // 3. Handlers
  const getPrompt = useCallback(() => {
    const shortDir = currentDir.replace(/^\/Users\/[^/]+/, '~');
    return `${shortDir} $ `;
  }, [currentDir]);

  const writePrompt = useCallback(() => {
    const xterm = xtermRef.current;
    if (xterm) {
      xterm.write(getPrompt());
    }
  }, [getPrompt]);

  const executeCommand = useCallback(async (command: string): Promise<string> => {
    if (!isTauri()) {
      // Fallback для браузера
      return `[Browser mode] Command: ${command}\r\nRun in Tauri app for real shell.\r\n`;
    }

    try {
      const result = await invoke<string>('execute_command', { command });
      return result;
    } catch (error) {
      return `Error: ${error}\r\n`;
    }
  }, []);

  const updateCurrentDir = useCallback(async () => {
    if (!isTauri()) return;
    
    try {
      const dir = await invoke<string>('get_current_dir');
      setCurrentDir(dir);
    } catch (error) {
      log(error as Error, 'invoke get_current_dir', {});
    }
  }, []);

  const handleInput = useCallback(async (data: string) => {
    const xterm = xtermRef.current;
    if (!xterm || isProcessingRef.current) return;

    try {
      // Enter
      if (data === '\r') {
        xterm.write('\r\n');
        const command = currentLineRef.current.trim();
        
        if (command) {
          isProcessingRef.current = true;
          
          const output = await executeCommand(command);
          
          if (output === '__CLEAR__') {
            xterm.clear();
          } else if (output) {
            // Конвертируем \n в \r\n для корректного отображения
            const formattedOutput = output.replace(/\n/g, '\r\n');
            xterm.write(formattedOutput);
            if (!formattedOutput.endsWith('\r\n')) {
              xterm.write('\r\n');
            }
          }

          terminalModule.addToHistory(command, output);
          onCommand?.(command);
          
          // Обновляем текущую директорию после cd
          if (command.startsWith('cd ') || command === 'cd') {
            await updateCurrentDir();
          }
          
          isProcessingRef.current = false;
        }

        currentLineRef.current = '';
        writePrompt();
        return;
      }

      // Backspace
      if (data === '\x7F') {
        if (currentLineRef.current.length > 0) {
          currentLineRef.current = currentLineRef.current.slice(0, -1);
          xterm.write('\b \b');
        }
        return;
      }

      // Ctrl+C
      if (data === '\x03') {
        xterm.write('^C\r\n');
        currentLineRef.current = '';
        isProcessingRef.current = false;
        writePrompt();
        return;
      }

      // Regular input
      if (data >= ' ' || data === '\t') {
        currentLineRef.current += data;
        xterm.write(data);
      }
    } catch (error) {
      log(error as Error, 'handleInput(data)', { data });
      isProcessingRef.current = false;
    }
  }, [executeCommand, onCommand, updateCurrentDir, writePrompt]);

  // 4. Effects
  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    const config = terminalModule.getConfig();

    try {
      const xterm = new XTerm({
        fontSize: config.fontSize,
        fontFamily: config.fontFamily,
        cursorBlink: config.cursorBlink,
        theme: config.theme,
        rows: 24,
        cols: 80,
      });

      const fitAddon = new FitAddon();
      xterm.loadAddon(fitAddon);

      xterm.open(terminalRef.current);
      fitAddon.fit();

      xterm.write(WELCOME_MESSAGE);

      xtermRef.current = xterm;
      fitAddonRef.current = fitAddon;

      // Инициализация: получаем текущую директорию
      if (isTauri()) {
        invoke<string>('get_current_dir').then((dir) => {
          setCurrentDir(dir);
          const shortDir = dir.replace(/^\/Users\/[^/]+/, '~');
          xterm.write(`${shortDir} $ `);
        }).catch(() => {
          xterm.write('~ $ ');
        });
      } else {
        xterm.write('~ $ ');
      }

      xterm.onData(handleInput);
    } catch (error) {
      log(error as Error, 'new XTerm(config)', { config });
    }

    return () => {
      xtermRef.current?.dispose();
      xtermRef.current = null;
      fitAddonRef.current = null;
    };
  }, [handleInput]);

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      try {
        fitAddonRef.current?.fit();
      } catch (error) {
        log(error as Error, 'fitAddon.fit()', {});
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 5. Render
  return (
    <div className="terminal-container">
      <div className="terminal-body" ref={terminalRef} />
    </div>
  );
};

export default Terminal;
