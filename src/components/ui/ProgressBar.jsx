import React from 'react';
import { motion } from 'framer-motion';

const BAR_COLORS = {
  indigo: 'bg-[#8B5CF6]',
  violet: 'bg-[#8B5CF6]',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  sky: 'bg-[#38BDF8]',
  blue: 'bg-[#38BDF8]',
};

export function ProgressBar({ value = 0, max = 100, tone = 'indigo', height = 'h-1.5', className = '' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`w-full rounded-full bg-[#182235] overflow-hidden ${height} ${className}`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full rounded-full ${BAR_COLORS[tone] || BAR_COLORS.indigo}`}
      />
    </div>
  );
}
