import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { Logo } from '../brand/Logo';
import { BRAND } from '../../data/mockData';

export function PublicFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-slate-800/80 bg-[#080B14] text-[#94A3B8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <Logo to="/" showTagline />
            <p className="text-xs sm:text-sm text-[#94A3B8] max-w-sm leading-relaxed">
              {BRAND.description} Built for verifiable talent discovery, measurable career readiness, and institutional alignment.
            </p>
            <div className="pt-2">
              <p className="text-xs font-medium text-[#F8FAFC] mb-2">
                Platform & labor telemetry updates
              </p>
              {subscribed ? (
                <div className="inline-flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 rounded-lg">
                  <CheckCircle2 className="w-4 h-4" />
                  Subscribed to release notes
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex items-center gap-2 max-w-sm">
                  <div className="relative flex-1">
                    <Mail className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@organization.edu"
                      aria-label="Work email for updates"
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-[#0D1220] border border-slate-800 text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    Join <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-[#F8FAFC] mb-4">
              Core Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/opportunities" className="hover:text-[#F8FAFC] transition-colors">Industry Collaboration</Link></li>
              <li><Link to="/resume-analyzer" className="hover:text-[#F8FAFC] transition-colors">AI Resume Analyzer</Link></li>
              <li><Link to="/skill-gap" className="hover:text-[#F8FAFC] transition-colors">Career & Skill Gap</Link></li>
              <li><Link to="/ai-mentor" className="hover:text-[#F8FAFC] transition-colors">AI Mentors & Voice</Link></li>
              <li><Link to="/interview-prep" className="hover:text-[#F8FAFC] transition-colors">AI Interview Prep</Link></li>
              <li><Link to="/analytics" className="hover:text-[#F8FAFC] transition-colors">Skill Demand Analytics</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-[#F8FAFC] mb-4">
              Portals
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/dashboard" className="hover:text-[#F8FAFC] transition-colors">Student Workspace</Link></li>
              <li><Link to="/company" className="hover:text-[#F8FAFC] transition-colors">Company Talent Portal</Link></li>
              <li><Link to="/university" className="hover:text-[#F8FAFC] transition-colors">University Outcomes</Link></li>
              <li><Link to="/admin" className="hover:text-[#F8FAFC] transition-colors">Admin Governance</Link></li>
              <li><Link to="/pricing" className="hover:text-[#F8FAFC] transition-colors">Pricing & Plans</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-[#F8FAFC] mb-4">
              Official Contact
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href={BRAND.emailUrl}
                  className="text-[#F8FAFC] hover:text-[#38BDF8] transition-colors break-all"
                >
                  {BRAND.contactEmail}
                </a>
              </li>
              <li>
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 transition-colors inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp: {BRAND.whatsappLocal}
                </a>
              </li>
              <li className="text-[#64748B]">Intl: +{BRAND.whatsappInternational}</li>
              <li className="pt-1">
                <Link to="/login" className="text-[#8B5CF6] hover:text-[#A78BFA]">
                  Portal Sign In →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>© {new Date().getFullYear()} SkillProof AI · Samad AI Solutions. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#faq" className="hover:text-[#94A3B8]">Security & Trust</a>
            <Link to="/pricing" className="hover:text-[#94A3B8]">Pricing & Licensing</Link>
            <Link to="/verify-email" className="hover:text-[#94A3B8]">Verification</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
