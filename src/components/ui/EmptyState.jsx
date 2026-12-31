import React from 'react';

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-dashed border-slate-800 bg-[#0D1220]/70 p-10 text-center flex flex-col items-center justify-center ${className}`}
    >
      {Icon && (
        <div className="w-10 h-10 rounded-lg bg-[#182235] border border-slate-700/60 flex items-center justify-center mb-3">
          <Icon className="w-5 h-5 text-[#94A3B8]" />
        </div>
      )}
      <h4 className="font-display text-sm font-semibold text-[#F8FAFC]">{title}</h4>
      {description && (
        <p className="text-xs text-[#94A3B8] mt-1 max-w-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
