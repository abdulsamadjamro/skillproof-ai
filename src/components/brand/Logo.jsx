import React from 'react';
import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md', showTagline = false }) {
  const iconDim = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  const content = (
    <div className="inline-flex items-center gap-2.5 group select-none">
      <div
        className={`${iconDim} relative flex items-center justify-center rounded-lg bg-gradient-to-br from-violet-600/90 via-indigo-600/90 to-blue-600/90 border border-white/15 shadow-lg shadow-indigo-950/50 transition-transform duration-200 group-hover:scale-[1.03]`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-[58%] h-[58%] text-white"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20 7V17L12 21.5L4 17V7L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 12.2L10.9 14.6L15.8 9.6"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-semibold tracking-tight text-slate-50 ${textSize}`}>
          SkillProof <span className="text-indigo-400">AI</span>
        </span>
        {showTagline && (
          <span className="text-[10px] tracking-wider uppercase text-slate-400 mt-1">
            Your Skills. Your Proof.
          </span>
        )}
      </div>
    </div>
  );

  if (!to) return content;
  return (
    <Link to={to} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-lg">
      {content}
    </Link>
  );
}
