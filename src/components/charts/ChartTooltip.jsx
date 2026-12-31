import React from 'react';

export function ChartTooltip({ active, payload, label, unit = '' }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="surface-glass rounded-xl px-3.5 py-2.5 shadow-xl border border-slate-700/70 text-xs">
      {label && <p className="font-medium text-slate-200 mb-1.5">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color || '#8B5CF6' }}
              />
              {entry.name}
            </span>
            <span className="font-mono-num font-semibold text-slate-100">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
