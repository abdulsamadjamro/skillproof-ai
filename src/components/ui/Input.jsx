import React from 'react';

export function InputField({
  label,
  error,
  hint,
  icon: Icon,
  rightElement,
  className = '',
  ...props
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="block text-xs font-medium text-[#CBD5E1]">{label}</label>}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          className={`w-full rounded-lg bg-[#0D1220] border ${
            error
              ? 'border-rose-500/60 focus:border-rose-400'
              : 'border-slate-800 focus:border-[#8B5CF6]/70'
          } text-sm text-[#F8FAFC] placeholder:text-[#64748B] ${
            Icon ? 'pl-9' : 'px-3.5'
          } ${rightElement ? 'pr-10' : 'pr-3.5'} py-2 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {error && <p className="text-xs text-rose-400">{error}</p>}
      {!error && hint && <p className="text-xs text-[#64748B]">{hint}</p>}
    </div>
  );
}
