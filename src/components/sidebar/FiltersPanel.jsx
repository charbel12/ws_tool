import React from 'react';
import { Filter } from 'lucide-react';
import Card from '../ui/Card';

const FiltersPanel = ({ filterKey, setFilterKey, filterType, setFilterType }) => {
  return (
    <Card title="Filters" icon={Filter}>
      <div className="flex flex-col gap-3">
        <div>
          <label className="input-label flex items-center gap-2">
            <span>Message Type</span>
          </label>
          <input 
            className="custom-input" 
            placeholder="e.g. Cars"
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
          />
        </div>
        <div>
          <label className="input-label flex items-center gap-2">
            <span>Filter Keys</span>
          </label>
          <input 
            className="custom-input" 
            placeholder="e.g. CarID, DoorStateF"
            value={filterKey}
            onChange={e => setFilterKey(e.target.value)}
          />
          <span className="text-[10px] text-gray-600 mt-1 block">Comma-separated keys to show</span>
        </div>
      </div>
    </Card>
  );
};

export default FiltersPanel;
