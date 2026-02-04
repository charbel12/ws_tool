import React, { useState } from 'react';
import { Server, Save, Trash, FolderOpen } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

const ConnectionPanel = ({ 
    url, setUrl, isConnected, handleConnect, handleDisconnect, connectionError, 
    autoReconnect, setAutoReconnect,
    profiles = {}, onSaveProfile, onLoadProfile, onDeleteProfile 
}) => {
  const [profileName, setProfileName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveClick = () => {
      if (isSaving) {
          if (profileName) {
              onSaveProfile(profileName);
              setProfileName('');
              setIsSaving(false);
          }
      } else {
          setIsSaving(true);
      }
  };

  return (
    <Card title="Connection" icon={Server}>
      <div className="flex flex-col gap-3">
        {/* Profile Management */}
        <div className="flex items-center gap-1 mb-2 border-b border-[#27272a] pb-2">
            {!isSaving ? (
                <div className="flex-1">
                    <select 
                        className="custom-input text-xs py-1 h-8" 
                        onChange={(e) => {
                            if (e.target.value) onLoadProfile(e.target.value);
                        }}
                        defaultValue=""
                    >
                        <option value="" disabled>Load Profile...</option>
                        {Object.keys(profiles).map(name => (
                            <option key={name} value={name}>{name}</option>
                        ))}
                    </select>
                </div>
            ) : (
                <div className="flex-1">
                     <input 
                        className="custom-input text-xs py-1 h-8"
                        placeholder="Profile Name"
                        value={profileName}
                        onChange={e => setProfileName(e.target.value)}
                        autoFocus
                    />
                </div>
            )}
            
            <button 
                onClick={handleSaveClick}
                className={`p-1 rounded hover:bg-[#27272a] ${isSaving && profileName ? 'text-green-500' : 'text-gray-400'}`}
                title="Save Profile"
            >
                <Save size={14}/>
            </button>
            {isSaving && (
                 <button onClick={() => setIsSaving(false)} className="p-1 text-gray-400 hover:text-red-400">
                     x
                 </button>
            )}
        </div>

        <div>
          <label className="input-label">SERVER URL</label>
          <input 
            className="custom-input" 
            value={url} 
            onChange={e => setUrl(e.target.value)}
            disabled={isConnected}
          />
        </div>
        {connectionError && <div className="text-xs text-red-400 bg-red-900/20 p-2 rounded border border-red-900/50">{connectionError}</div>}
        
        <div className="flex items-center gap-2 mt-1">
             <input 
                type="checkbox" 
                id="auto-reconnect" 
                checked={autoReconnect}
                onChange={(e) => setAutoReconnect(e.target.checked)}
                className="w-3 h-3 accent-indigo-500 cursor-pointer"
             />
             <label htmlFor="auto-reconnect" className="text-xs text-gray-400 cursor-pointer select-none">
                Auto-Reconnect
             </label>
        </div>

        {!isConnected ? (
          <Button variant="primary" onClick={handleConnect} className="w-full mt-1" style={{width: '100%'}}>Connect</Button>
        ) : (
          <Button variant="danger" onClick={handleDisconnect} className="w-full mt-2" style={{width: '100%'}}>Disconnect</Button>
        )}
      </div>
    </Card>
  );
};

export default ConnectionPanel;
