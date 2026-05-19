import React from 'react';
import { ChevronDown, Map as MapIcon, List as ListIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { SEVERITY_OPTIONS, STATUS_OPTIONS } from '../mock';

function Pill({ label, options, value, onChange }) {
  const current = options.find((o) => o.value === value) || options[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur border border-neutral-200 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-neutral-800 shadow-sm hover:border-neutral-300">
          {current.label}
          <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[160px]">
        {options.map((o) => (
          <DropdownMenuItem key={o.value} onClick={() => onChange(o.value)} className={value === o.value ? 'font-semibold' : ''}>
            {o.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function FilterBar({ severity, setSeverity, status, setStatus, view, setView }) {
  return (
    <div className="absolute top-[110px] left-0 right-0 z-[800] px-3 sm:px-4 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Pill options={SEVERITY_OPTIONS} value={severity} onChange={setSeverity} />
        <Pill options={STATUS_OPTIONS} value={status} onChange={setStatus} />
      </div>
      <div className="flex items-center bg-white/95 backdrop-blur border border-neutral-200 rounded-full shadow-sm p-0.5">
        <button
          onClick={() => setView('map')}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium transition-colors ${view === 'map' ? 'bg-[#7A1E1E] text-white' : 'text-neutral-700 hover:text-neutral-900'}`}
        >
          <MapIcon className="h-3.5 w-3.5" /> Map
        </button>
        <button
          onClick={() => setView('list')}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium transition-colors ${view === 'list' ? 'bg-[#7A1E1E] text-white' : 'text-neutral-700 hover:text-neutral-900'}`}
        >
          <ListIcon className="h-3.5 w-3.5" /> List
        </button>
      </div>
    </div>
  );
}
