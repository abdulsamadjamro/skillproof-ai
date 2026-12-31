import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { Logo } from '../../components/brand/Logo';

export function evaluatePasswordStrength(password) {
  if (!password) return { score: 0, label: 'Enter password', color: 'bg-slate-700' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Strong', color: 'bg-[#38BDF8]' };
  return { score: 4, label: 'Enterprise Strong', color: 'bg-emerald-500' };
}

export function PasswordStrengthMeter({ password }) {
  const { score, label, color } = evaluatePasswordStrength(password);
  return (
    <div className="space-y-1.5 pt-1">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className={`h-1 rounded-full transition-colors duration-200 ${
              score >= idx ? color : 'bg-[#182235]'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#64748B]">8+ chars, mixed case, number & symbol</span>
        <span className="font-medium text-[#CBD5E1]">{label}</span>
      </div>
    </div>
  );
}

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#080B14] text-[#F8FAFC] grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 border-r border-slate-800/80 bg-[#0D1220] bg-grid-architectural relative overflow-hidden">
        <div className="absolute inset-0 hero-highlight-glow pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between">
          <Logo to="/" showTagline />
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#111827] border border-slate-800 text-xs text-[#94A3B8]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            JWT & Role-Based Access Control
          </div>
          <h2 className="font-display text-3xl font-bold text-[#F8FAFC] leading-tight">
            Your Skills. Your Proof. Your Future.
          </h2>
          <p className="text-sm text-[#94A3B8] leading-relaxed">
            Access your verified SkillProof workspace, run AI resume & skill-gap audits, collaborate on industry sprints, or manage university cohort outcomes.
          </p>
          <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
            <p className="text-xs font-medium text-[#F8FAFC]">Authentication Flows</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <Link to="/login" className="text-[#8B5CF6] hover:text-[#A78BFA]">Login</Link>
              <span className="text-slate-700">·</span>
              <Link to="/signup" className="text-[#8B5CF6] hover:text-[#A78BFA]">Signup</Link>
              <span className="text-slate-700">·</span>
              <Link to="/forgot-password" className="text-[#8B5CF6] hover:text-[#A78BFA]">Forgot Password</Link>
              <span className="text-slate-700">·</span>
              <Link to="/reset-password" className="text-[#8B5CF6] hover:text-[#A78BFA]">Reset Password</Link>
              <span className="text-slate-700">·</span>
              <Link to="/verify-email" className="text-[#8B5CF6] hover:text-[#A78BFA]">Verify Email</Link>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#64748B]">
          SkillProof AI · Samad AI Solutions
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center items-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <Logo to="/" size="sm" />
            <Link to="/" className="text-xs text-[#94A3B8] hover:text-[#F8FAFC] inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </Link>
          </div>

          <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 sm:p-8 shadow-2xl">
            <div className="mb-6">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-[#94A3B8] mt-1.5">{subtitle}</p>}
            </div>
            {children}
          </div>

          <p className="text-center text-xs text-[#64748B]">
            <Link to="/" className="hover:text-[#94A3B8] inline-flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" /> Return to SkillProof AI Landing Page
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
