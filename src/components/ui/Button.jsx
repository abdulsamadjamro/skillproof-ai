import React from 'react';
import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white border border-white/10 shadow-sm',
  secondary:
    'bg-[#182235] hover:bg-[#1E293B] text-[#F8FAFC] border border-slate-700/70 hover:border-slate-600',
  ghost:
    'bg-transparent hover:bg-[#182235]/70 text-[#94A3B8] hover:text-[#F8FAFC] border border-transparent',
  outline:
    'bg-transparent hover:bg-[#8B5CF6]/10 text-[#F8FAFC] border border-slate-700 hover:border-[#8B5CF6]/60',
  danger:
    'bg-rose-500/12 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30',
};

const SIZES = {
  xs: 'px-2.5 py-1.5 text-xs gap-1.5 rounded-md',
  sm: 'px-3.5 py-2 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-5 py-2.5 text-sm gap-2 rounded-lg',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  type = 'button',
  onClick,
  icon: Icon,
  iconRight: IconRight,
  ...props
}) {
  const isDisabled = disabled || loading;
  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      whileTap={isDisabled ? undefined : { scale: 0.99 }}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/70 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0" />
      ) : (
        Icon && <Icon className="w-4 h-4 shrink-0" />
      )}
      {children}
      {!loading && IconRight && <IconRight className="w-4 h-4 shrink-0" />}
    </motion.button>
  );
}
