import React from 'react';
import { Terminal } from 'lucide-react';
import JsonView from 'react18-json-view';
import 'react18-json-view/src/style.css';

const LogConsole = ({ logs, logsEndRef }) => {
  if (logs.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-600 opacity-30 mt-20">
        <Terminal size={24} />
        <p className="mt-4 font-mono text-sm">Waiting for events...</p>
      </div>
    );
  }

  return (
    <>
      {logs.map(log => (
        <div key={log.id} className="log-entry">
          <div className="log-meta">
            <span className="log-time">{log.timestamp.toLocaleTimeString()}</span>
            <span className={`log-tag ${
              log.type === 'in' ? 'tag-in' : 
              log.type === 'sys' ? 'tag-sys' : 'tag-err'
            }`}>
              {log.type.toUpperCase()}
            </span>
          </div>
          <div className="log-content">
            {typeof log.message === 'object' ? (
                <div className="json-wrapper">
                    <JsonView 
                      src={log.message} 
                      collapsed={3} 
                      fontSize={12}
                      enableClipboard={true}
                      displayDataTypes={false}
                      theme="monokai" 
                      displayObjectSize={true} 
                      groupArraysAfterLength={20} 
                      style={{
                          backgroundColor: '#272822',
                          fontFamily: 'Menlo, Monaco, "Courier New", monospace',
                          borderRadius: '4px',
                      }}
                  />
                </div>
            ) : (
                log.message
            )}
          </div>
        </div>
      ))}
      <div ref={logsEndRef}/>
    </>
  );
};

export default LogConsole;
