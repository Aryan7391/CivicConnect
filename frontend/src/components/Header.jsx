import React from 'react';
import { Send } from 'lucide-react';

export default function Header() {
  return (
    <header className="absolute top-0 left-0 right-0 z-[1000] flex items-center justify-between px-4 sm:px-6 py-3 pointer-events-none">
      <div className="flex items-baseline gap-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-md shadow-sm pointer-events-auto">
        <span className="text-lg sm:text-xl font-bold tracking-tight text-[#1A1A1A]">Ama</span>
        <span className="text-lg sm:text-xl font-bold tracking-tight text-[#7A1E1E] font-odia">କଚରା</span>
        <span className="text-[10px] sm:text-xs text-neutral-400 ml-1 tracking-widest">v1.0.0</span>
      </div>
      <a
        href="#"
        onClick={(e) => e.preventDefault()}
        className="pointer-events-auto bg-white/90 backdrop-blur p-2 rounded-md shadow-sm hover:bg-white transition-colors"
        aria-label="Follow on Telegram"
      >
        <Send className="h-4 w-4 text-[#7A1E1E]" />
      </a>
    </header>
  );
}
