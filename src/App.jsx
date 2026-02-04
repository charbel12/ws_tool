import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import './App.css';

// Components
import Header from './components/dashboard/Header';
import LogConsole from './components/dashboard/LogConsole';
import ConnectionPanel from './components/sidebar/ConnectionPanel';
import ControlsPanel from './components/sidebar/ControlsPanel';
import FiltersPanel from './components/sidebar/FiltersPanel';
import MessagePanel from './components/sidebar/MessagePanel';

const App = () => {
  // --- Connection State ---
  const [url, setUrl] = useState('wss://echo.websocket.org');
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState(null);
  const [connectionError, setConnectionError] = useState(null);
  const [autoReconnect, setAutoReconnect] = useState(false);
  const [displayScrollBtn, setDisplayScrollBtn] = useState(false);
  
  // --- Profiles State ---
  const [profiles, setProfiles] = useState({});

  // Refs
  const isIntentionalDisconnect = useRef(true); 
  const reconnectTimeoutRef = useRef(null);
  const logsEndRef = useRef(null);

  // --- Data State ---
  const [logs, setLogs] = useState([]);
  const [filterKey, setFilterKey] = useState('');
  const [filterType, setFilterType] = useState('');

  // Refs
  const logsContainerRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);

  // Scroll Handler
  const handleScroll = () => {
      const container = logsContainerRef.current;
      if (!container) return;
      
      const { scrollTop, scrollHeight, clientHeight } = container;
      // If user is within 50px of bottom, auto-scroll is ON
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      shouldAutoScrollRef.current = isAtBottom;
  };

  // Scroll Controls
  const handleScrollToTop = () => {
    if (logsContainerRef.current) {
        logsContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  // Load Profiles on Mount
  useEffect(() => {
      try {
          const saved = localStorage.getItem('ws_profiles');
          if (saved) setProfiles(JSON.parse(saved));
      } catch {}
  }, []);

  const saveProfile = (name) => {
      if (!name) return;
      const newProfiles = { ...profiles, [name]: { url, filterKey, filterType } };
      setProfiles(newProfiles);
      localStorage.setItem('ws_profiles', JSON.stringify(newProfiles));
      addLog('sys', `Profile "${name}" saved.`);
  };

  const loadProfile = (name) => {
      const profile = profiles[name];
      if (profile) {
          if (profile.url) setUrl(profile.url);
          if (profile.filterKey) setFilterKey(profile.filterKey);
          if (profile.filterType) setFilterType(profile.filterType);
          addLog('sys', `Profile "${name}" loaded.`);
      }
  };

  const deleteProfile = (name) => {
      const newProfiles = { ...profiles };
      delete newProfiles[name];
      setProfiles(newProfiles);
      localStorage.setItem('ws_profiles', JSON.stringify(newProfiles));
  };

  // Auto-Reconnect Logic
  useEffect(() => {
     if (autoReconnect && !isConnected && !isIntentionalDisconnect.current) {
         if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
         
         reconnectTimeoutRef.current = setTimeout(() => {
             addLog('sys', `Auto-reconnecting to ${url}...`);
             handleConnect();
         }, 3000);
     }
     return () => {
         if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
     };
  }, [isConnected, autoReconnect, url]); 

  // --- Logic ---
  const handleConnect = () => {
    if (isConnected || (socket && socket.readyState !== WebSocket.CLOSED)) return; 
    
    setConnectionError(null);
    isIntentionalDisconnect.current = false; 

    try {
      if (!url.startsWith('ws://') && !url.startsWith('wss://')) throw new Error('Invalid Protocol');
      const ws = new WebSocket(url);
      
      ws.onopen = () => {
        setIsConnected(true);
        addLog('sys', `Connected to ${url}`);
      };
      
      ws.onmessage = (e) => {
        let content = e.data;
        try { content = JSON.parse(e.data); } catch {}
        addLog('in', content);
        setDisplayScrollBtn(true)
      };
      
      ws.onclose = (e) => {
        setIsConnected(false);
        setSocket(null);
        addLog('sys', `Disconnected (Code: ${e.code})`);
      };
      
      ws.onerror = () => {
        setConnectionError('Connection Failed');
        addLog('err', 'WebSocket Error');
      };
      
      setSocket(ws);
    } catch (err) {
      setConnectionError(err.message);
      setIsConnected(false); 
    }
  };

  const handleDisconnect = () => {
    isIntentionalDisconnect.current = true; 
    if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    if (socket) socket.close();
  };

  const sendMessage = (content) => {
      if (socket && socket.readyState === WebSocket.OPEN) {
          try {
              socket.send(content);
              let logContent = content;
              try { logContent = JSON.parse(content); } catch {}
              addLog('out', logContent);
          } catch (err) {
              addLog('err', `Failed to send: ${err.message}`);
          }
      } else {
        addLog('err', 'Cannot send: Not Connected');
      }
  };

  const addLog = (type, message) => {
    setLogs(prev => [...prev.slice(-999), { 
        id: Date.now() + Math.random(), 
        type, 
        message, 
        timestamp: new Date() 
    }]);

  };



  // --- Deep Pick Algorithm ---
  const deepPick = (obj, keysSet) => {
      if (typeof obj !== 'object' || obj === null) return undefined;

      if (Array.isArray(obj)) {
          const filtered = obj.map(item => deepPick(item, keysSet)).filter(i => i !== undefined);
          return filtered.length > 0 ? filtered : undefined;
      }

      const result = {};
      let hasMatch = false;

      for (const [key, val] of Object.entries(obj)) {
          if (keysSet.has(key)) {
              result[key] = val;
              hasMatch = true;
          } else {
              const child = deepPick(val, keysSet);
              if (child !== undefined) {
                  result[key] = child;
                  hasMatch = true;
              }
          }
      }
      return hasMatch ? result : undefined;
  };

  const filteredLogs = logs.map(log => {
      if (log.type !== 'in') return log; 

      // 0. MessageType Filter
      if (filterType) {
          const msg = log.message;
          if (typeof msg !== 'object' || msg === null) return null;
          if (!msg.MessageType || !String(msg.MessageType).toLowerCase().includes(filterType.toLowerCase())) {
              return null;
          }
      }

      const keysSet = new Set(filterKey.split(',').map(k => k.trim()).filter(k => k));
      
      // 1. Projection (Key Filter)
      let displayMessage = log.message;
      if (keysSet.size > 0) {
          const projected = deepPick(log.message, keysSet);
          if (projected === undefined) return null; 
          displayMessage = projected;
      }

      return { ...log, message: displayMessage };

  }).filter(Boolean); 

  return (
    <div className="dashboard-container font-sans">
        <Header isConnected={isConnected} />

        {/* SIDEBAR */}
        <aside className="dashboard-sidebar custom-scrollbar">
            <ConnectionPanel 
                url={url} 
                setUrl={setUrl} 
                isConnected={isConnected} 
                handleConnect={handleConnect} 
                handleDisconnect={handleDisconnect} 
                connectionError={connectionError} 
                autoReconnect={autoReconnect}
                setAutoReconnect={setAutoReconnect}
                profiles={profiles}
                onSaveProfile={saveProfile}
                onLoadProfile={loadProfile}
                onDeleteProfile={deleteProfile}
            />
            <MessagePanel 
                sendMessage={sendMessage}
                isConnected={isConnected}
            />

            <FiltersPanel 
                filterKey={filterKey} 
                setFilterKey={setFilterKey} 
                filterType={filterType}
                setFilterType={setFilterType}
            />

            <ControlsPanel 
                clearLogs={() => setLogs([])} 
            />
        </aside>

        {/* MAIN CONTENT */}
        <main className="dashboard-main relative">
            <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-[#0d0d0f] to-transparent z-10 pointer-events-none"/>
            <div 
                className="flex-1 overflow-auto custom-scrollbar pb-10" 
                ref={logsContainerRef}
                onScroll={handleScroll}
            >
                <LogConsole logs={filteredLogs} logsEndRef={logsEndRef} />
            </div>

            {/* Scroll Controls */}
            <div className="absolute align-items-end ms-auto p-3">
                <button 
                    onClick={handleScrollToTop}
                    className="p-2 bg-[#27272a]  text-gray-300 rounded-lg shadow-lg transition-colors"
                    title="Scroll to Top"
                    style={{borderRadius: '40%', display: displayScrollBtn ? 'block' : 'none' }}
                >
                    <ArrowUp size={16} />
                </button>
            </div>
            {/* Stats Footer */}
            <div className="absolute bottom-0 left-0 right-0 bg-[#18181b] border-t border-[#27272a] px-4 py-1 text-[10px] text-gray-500 flex justify-between">
                <span>Total Events: {logs.length}</span>
                <span>Filtered View: {filteredLogs.length}</span>
            </div>
        </main>
    </div>
  );
};

export default App;