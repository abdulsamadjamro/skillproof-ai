import React from 'react';

export function Card({
  children,
  className = '',
  hover = false,
  elevated = false,
  padding = 'p-5',
  ...props
}) {
  return (
    <div
      className={`${elevated ? 'surface-elevated' : 'surface-card'} rounded-xl ${
        hover ? 'surface-card-hover' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
      <div>
        <h3 className="font-display text-[15px] font-semibold text-[#F8FAFC] leading-snug">
          {title}
        </h3>
        {subtitle && <p className="text-xs text-[#94A3B8] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
