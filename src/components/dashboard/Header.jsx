import React from 'react';

const Header = ({ isConnected }) => {
  return (
    <header className="dashboard-header justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold tracking-tight text-white">WebSocket Client</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center text-sm bg-black/20 p-3 rounded-full border border-white/5 mx-2">
          <span className={isConnected ? 'text-emerald-400' : 'text-gray-400'} style={{color: isConnected ? 'green' : 'red'}}>
            {isConnected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
