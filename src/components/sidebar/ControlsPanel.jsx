import React from 'react';
import { Terminal, Trash2 } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

const ControlsPanel = ({ clearLogs }) => {
  return (
    <Card title="Controls" icon={Terminal}>
      <div className="grid grid-cols-2 gap-2" style={{display: "grid"}}>
        <Button onClick={clearLogs}>
          <Trash2 size={14}/> Clear
        </Button>
      </div>
    </Card>
  );
};

export default ControlsPanel;
