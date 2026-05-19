import React from 'react';
import { Plus, Minus, Locate } from 'lucide-react';

// Standalone component using vanilla leaflet via window not feasible — instead use callbacks
export default function MapControls({ onZoomIn, onZoomOut, onLocate }) {
  return (
    <div className="absolute bottom-[80px] right-3 sm:right-4 z-[700] flex flex-col gap-2">
      <button onClick={onLocate} className="bg-white border border-neutral-200 rounded-md shadow-sm w-9 h-9 flex items-center justify-center hover:bg-neutral-50" aria-label="Center map">
        <Locate className="h-4 w-4 text-neutral-700" />
      </button>
      <div className="bg-white border border-neutral-200 rounded-md shadow-sm overflow-hidden">
        <button onClick={onZoomIn} className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50 border-b border-neutral-200" aria-label="Zoom in">
          <Plus className="h-4 w-4 text-neutral-700" />
        </button>
        <button onClick={onZoomOut} className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50" aria-label="Zoom out">
          <Minus className="h-4 w-4 text-neutral-700" />
        </button>
      </div>
    </div>
  );
}