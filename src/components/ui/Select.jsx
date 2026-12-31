import React from 'react';
import { ChevronDown } from 'lucide-react';

export function SelectField({
  label,
  options = [],
  value,
  onChange,
  className = '',
  ariaLabel,
  ...props
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="block text-xs font-medium text-[#CBD5E1]">{label}</label>}
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          aria-label={ariaLabel || label}
          className="w-full appearance-none rounded-lg bg-[#0D1220] border border-slate-800 hover:border-slate-700 focus:border-[#8B5CF6]/70 text-xs sm:text-sm text-[#F8FAFC] pl-3 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all cursor-pointer"
          {...props}
        >
          {options.map((opt) => {
            const val = typeof opt === 'string' ? opt : opt.value;
            const lbl = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={val} value={val} className="bg-[#0D1220] text-[#F8FAFC]">
                {lbl}
              </option>
            );
          })}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );
}
