import React from 'react';

export function Tabs({ tabs, activeTab, onChange, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-lg bg-[#0D1220] border border-slate-800 ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#182235] text-[#F8FAFC] border border-slate-700/80'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] border border-transparent'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            {tab.label}
            {tab.count !== undefined && (
              <span className="font-mono-num text-[10px] px-1.5 py-0.2 rounded bg-[#080B14] text-[#94A3B8]">
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
