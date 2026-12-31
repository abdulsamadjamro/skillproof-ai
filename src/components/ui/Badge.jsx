import React from 'react';

const TONES = {
  neutral: 'bg-[#182235] text-[#94A3B8] border-slate-700/60',
  violet: 'bg-[#8B5CF6]/12 text-[#C4B5FD] border-[#8B5CF6]/30',
  indigo: 'bg-[#8B5CF6]/12 text-[#C4B5FD] border-[#8B5CF6]/30',
  blue: 'bg-[#38BDF8]/10 text-[#7DD3FC] border-[#38BDF8]/25',
  sky: 'bg-[#38BDF8]/10 text-[#7DD3FC] border-[#38BDF8]/25',
  emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
};

export function Badge({ children, tone = 'neutral', className = '', dot = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            tone === 'emerald'
              ? 'bg-emerald-400'
              : tone === 'amber'
              ? 'bg-amber-400'
              : tone === 'rose'
              ? 'bg-rose-400'
              : tone === 'violet' || tone === 'indigo'
              ? 'bg-[#8B5CF6]'
              : 'bg-[#38BDF8]'
          }`}
        />
      )}
      {children}
    </span>
  );
}
