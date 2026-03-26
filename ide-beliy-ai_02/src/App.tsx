/**
 * APP COMPONENT - IDE с терминалом и логгером
 */
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Terminal, terminalModule } from './modules/terminal';
import { LoggerPanel } from './modules/logger';
import { registry } from './core';

const MIN_PANEL_HEIGHT = 100;
const MAX_PANEL_HEIGHT_PERCENT = 80;
const DEFAULT_PANEL_HEIGHT = 200;

type PanelTab = 'terminal' | 'logger';

const App: React.FC = () => {
  // 1. State
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [panelHeight, setPanelHeight] = useState(DEFAULT_PANEL_HEIGHT);
  const [activeTab, setActiveTab] = useState<PanelTab>('terminal');
  const [logCount, setLogCount] = useState(0);

  // 2. Refs
  const isResizingRef = useRef(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);

  // 3. Effects
  useEffect(() => {
    const initModules = async () => {
      // Проверяем, не зарегистрирован ли уже модуль (для HMR)
      if (!registry.has(terminalModule.getName())) {
        registry.register(terminalModule);
      }
      await registry.initAll();
    };

    initModules();

    return () => {
      registry.reset();
    };
  }, []);

  // 4. Handlers
  const handleCommand = (command: string) => {
    // Дополнительная логика обработки команд
  };

  const togglePanel = () => {
    setIsPanelOpen(!isPanelOpen);
  };

  const handleTabClick = (tab: PanelTab) => {
    if (activeTab === tab && isPanelOpen) {
      setIsPanelOpen(false);
    } else {
      setActiveTab(tab);
      setIsPanelOpen(true);
    }
  };

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    startYRef.current = e.clientY;
    startHeightRef.current = panelHeight;
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';
  }, [panelHeight]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;

      const deltaY = startYRef.current - e.clientY;
      const newHeight = startHeightRef.current + deltaY;
      const maxHeight = window.innerHeight * (MAX_PANEL_HEIGHT_PERCENT / 100);

      setPanelHeight(Math.min(Math.max(newHeight, MIN_PANEL_HEIGHT), maxHeight));
    };

    const handleMouseUp = () => {
      if (isResizingRef.current) {
        isResizingRef.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // 5. Render
  return (
    <div className="app">
      {/* Основная область редактора */}
      <main className="app__main">
        <div className="app__editor-placeholder">
          <span>Editor Area</span>
        </div>
      </main>

      {/* Панель внизу */}
      <div 
        className={`app__panel ${isPanelOpen ? 'app__panel--open' : ''}`}
        style={isPanelOpen ? { height: panelHeight } : undefined}
      >
        {/* Resize handle */}
        {isPanelOpen && (
          <div 
            className="app__panel-resize"
            onMouseDown={handleResizeStart}
          />
        )}
        
        <div className="app__panel-header">
          <div className="app__panel-tabs">
            <button 
              className={`app__panel-tab ${activeTab === 'terminal' && isPanelOpen ? 'app__panel-tab--active' : ''}`}
              onClick={() => handleTabClick('terminal')}
            >
              Terminal
            </button>
            <button 
              className={`app__panel-tab ${activeTab === 'logger' && isPanelOpen ? 'app__panel-tab--active' : ''}`}
              onClick={() => handleTabClick('logger')}
            >
              Logger
              {logCount > 0 && (
                <span className="app__panel-tab-badge">{logCount}</span>
              )}
            </button>
          </div>
          <div className="app__panel-actions">
            <button 
              className="app__panel-btn"
              onClick={togglePanel}
              title={isPanelOpen ? 'Hide Panel' : 'Show Panel'}
            >
              {isPanelOpen ? '−' : '+'}
            </button>
          </div>
        </div>
        {isPanelOpen && (
          <div className="app__panel-content">
            {activeTab === 'terminal' && (
              <Terminal onCommand={handleCommand} />
            )}
            {activeTab === 'logger' && (
              <LoggerPanel onLogCount={setLogCount} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
