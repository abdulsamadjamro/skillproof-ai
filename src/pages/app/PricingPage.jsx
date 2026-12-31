import React, { useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, Sparkles, MessageCircle, Mail } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PRICING_PLANS, AI_CREDIT_PACKAGES, BRAND } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';
import { api, getStoredToken } from '../../lib/api';

export function PricingPage() {
  const { activePlanId, setActivePlanId, addToast } = useAppState();
  const [annual, setAnnual] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleConfirmPlan = async (e) => {
    e.preventDefault();
    if (!checkoutPlan) return;
    setSubmitting(true);
    try {
      if (getStoredToken()) {
        await api.subscriptions.selectPlan({
          planId: checkoutPlan.id,
          billingCycle: annual ? 'annual' : 'monthly',
        });
      }
      setActivePlanId(checkoutPlan.id);
      addToast(
        `Recorded ${checkoutPlan.name} selection (payment gateway integration pending).`,
        'success'
      );
      setCheckoutPlan(null);
    } catch (err) {
      addToast(err.message || 'Could not update plan preference.', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreditRequest = async (pack) => {
    try {
      if (getStoredToken()) {
        await api.subscriptions.requestCredits(pack.id);
      }
      addToast(
        `${pack.name} (${pack.credits} credits · ${pack.label}) recorded as pending payment gateway.`,
        'info'
      );
    } catch (err) {
      addToast(err.message || 'Could not record credit package request.', 'warning');
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
            Billing & Subscriptions
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Plans, Licensing & AI Credit Packages
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Initial PKR pricing for Students, Companies, and Universities. Safepay checkout activates once merchant keys are configured.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-[#0D1220] border border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              !annual ? 'bg-[#182235] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              annual ? 'bg-[#182235] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Annual (Save ~17%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {PRICING_PLANS.map((plan) => {
          const isCurrent = activePlanId === plan.id;
          const price = annual ? plan.annualPrice : plan.monthlyPrice;
          return (
            <Card
              key={plan.id}
              className={`p-6 flex flex-col justify-between ${
                isCurrent
                  ? 'border-emerald-500/50 shadow-lg shadow-emerald-950/20'
                  : plan.highlighted
                  ? 'border-indigo-500/45'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-indigo-300">{plan.audience}</span>
                  {isCurrent && <Badge tone="emerald">Current Plan</Badge>}
                </div>
                <h3 className="font-display text-lg font-semibold text-white mt-2">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-mono-num text-3xl font-bold text-white">
                    {price === null ? plan.customPriceLabel : `Rs. ${price.toLocaleString()}`}
                  </span>
                  {price !== null && <span className="text-xs text-slate-400">/ mo</span>}
                </div>
                <p className="text-xs text-slate-400 mt-3 leading-relaxed">{plan.description}</p>

                <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={isCurrent ? 'secondary' : plan.highlighted ? 'primary' : 'outline'}
                className="w-full mt-6"
                disabled={isCurrent}
                onClick={() => setCheckoutPlan(plan)}
              >
                {isCurrent ? 'Active Plan' : plan.cta}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* One-Time AI Credit Packages */}
      <Card className="p-6">
        <CardHeader
          title="One-Time AI Credit Packages"
          subtitle="Top up AI Resume Audits, Mentor chats, and Interview evaluations independently"
          action={<Sparkles className="w-4 h-4 text-violet-400" />}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {AI_CREDIT_PACKAGES.map((pack) => (
            <div
              key={pack.id}
              className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{pack.name}</span>
                  <Badge tone="sky">{pack.credits} Credits</Badge>
                </div>
                <p className="font-mono-num text-xl font-bold text-white mt-2">{pack.label}</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  One-time top-up · Gateway pending integration
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => handleCreditRequest(pack)}>
                Request Credit Pack
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Free vs Paid & AI Credit Consumption Matrix */}
      <Card className="p-6 space-y-4">
        <CardHeader
          title="Feature Access & AI Credit Consumption"
          subtitle="Clear breakdown of Free vs. Paid capabilities and credit usage"
          action={<Badge tone="amber">Safepay Sandbox · Not Configured</Badge>}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-1.5">
            <p className="font-semibold text-white">Always Free (Rs. 0)</p>
            <p className="text-slate-400 leading-relaxed">
              Public opportunity discovery, Student-Company applications, Industry Demand Analytics charts, 15 monthly AI credits, and 3 Resume audits/month.
            </p>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-1.5">
            <p className="font-semibold text-white">Paid Subscriptions</p>
            <p className="text-slate-400 leading-relaxed">
              Student Pro (Rs. 499/mo) unlocks 150 AI credits & higher interview/mentor caps. Company Pro (Rs. 4,999/mo) unlocks 25 active sprints & candidate shortlisting.
            </p>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-1.5">
            <p className="font-semibold text-white">How AI Credits Work</p>
            <p className="text-slate-400 leading-relaxed">
              1 AI Credit is consumed per AI Resume Audit, Skill-Gap Report, Mentor reply, or Interview Answer evaluation. One-time credit packs never expire monthly.
            </p>
          </div>
        </div>
      </Card>

      {/* Official Institutional / Billing Contact */}
      <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            University Annual Contracts & Direct Billing Support
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Reach SkillProof AI directly via WhatsApp ({BRAND.whatsappLocal}) or Email ({BRAND.contactEmail}).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="secondary" size="sm" icon={MessageCircle}>
              WhatsApp {BRAND.whatsappLocal}
            </Button>
          </a>
          <a href={BRAND.emailUrl}>
            <Button variant="outline" size="sm" icon={Mail}>
              Email Support
            </Button>
          </a>
        </div>
      </Card>

      {/* Billing Ledger */}
      <Card className="p-6">
        <CardHeader
          title="Subscription Ledger (Pending Gateway Integration)"
          subtitle="Real card payments are disabled until a payment provider is integrated"
          action={<CreditCard className="w-4 h-4 text-slate-400" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-3 font-medium">Reference ID</th>
                <th className="pb-3 font-medium">Plan / Package</th>
                <th className="pb-3 font-medium">Cycle</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              <tr>
                <td className="py-3 font-mono-num">INV-2026-1201</td>
                <td className="py-3">Student Pro</td>
                <td className="py-3">Monthly</td>
                <td className="py-3 font-mono-num">Rs. 499</td>
                <td className="py-3">
                  <Badge tone="amber">Pending Gateway Setup</Badge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(checkoutPlan)}
        onClose={() => setCheckoutPlan(null)}
        title={`Select ${checkoutPlan?.name || ''}`}
        subtitle="Subscription intent confirmation (No live payment charged)"
      >
        <form onSubmit={handleConfirmPlan} className="space-y-4">
          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Your plan selection is recorded in the backend with status{' '}
              <span className="font-mono-num text-white">pending_payment_gateway</span>. No raw card details are collected or stored.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCheckoutPlan(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Confirm Selection'}
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
