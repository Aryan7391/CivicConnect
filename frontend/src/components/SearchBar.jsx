import React, { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { WARDS } from '../mock';

export default function SearchBar({ onSelect }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const results = query.trim().length > 0
    ? WARDS.filter((w) =>
        w.name.toLowerCase().includes(query.toLowerCase()) ||
        w.zone.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (ward) => {
    onSelect(ward);
    setQuery('');
    setOpen(false);
  };

  return (
    <div ref={ref} className="absolute top-[52px] left-1/2 -translate-x-1/2 z-[800] w-[280px] sm:w-[360px]">
      <div className="flex items-center bg-white/95 backdrop-blur border border-neutral-200 rounded-full shadow-sm px-3 py-1.5 gap-2">
        <Search className="h-3.5 w-3.5 text-neutral-400 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search ward…"
          className="flex-1 bg-transparent text-[13px] text-neutral-800 placeholder-neutral-400 outline-none"
        />
        {query && (
          <button onClick={() => { setQuery(''); setOpen(false); }}>
            <X className="h-3.5 w-3.5 text-neutral-400 hover:text-neutral-600" />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg overflow-hidden">
          {results.map((w) => (
            <button
              key={w.id}
              onClick={() => handleSelect(w)}
              className="w-full text-left px-4 py-2.5 hover:bg-neutral-50 border-b border-neutral-100 last:border-0"
            >
              <div className="text-[13px] font-medium text-neutral-900">{w.name}</div>
              <div className="text-[11px] text-neutral-400">{w.zone}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}