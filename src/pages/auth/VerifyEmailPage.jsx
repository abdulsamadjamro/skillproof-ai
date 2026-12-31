import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MailCheck, RefreshCw, CheckCircle2, ArrowRight } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { InputField } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAppState } from '../../context/AppStateContext';

export function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useAppState();
  const email = location.state?.email || 'aarav.mehta@university.edu.demo';

  const [code, setCode] = useState('482910');
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleVerify = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit verification code (e.g., 482910).');
      return;
    }
    setError('');
    setVerified(true);
    addToast('Email verified in preview mode', 'success');
  };

  const handleResend = () => {
    setCooldown(30);
    addToast(`Verification code re-sent to ${email} (Preview)`, 'info');
  };

  return (
    <AuthLayout
      title="Verify your email address"
      subtitle="Confirm your inbox to activate your verified SkillProof workspace."
    >
      {verified ? (
        <div className="space-y-5">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-medium text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Email Verified Successfully
            </div>
            <p className="text-xs text-slate-300">
              Your account <span className="font-mono-num text-white">{email}</span> is ready.
            </p>
          </div>
          <Button
            variant="primary"
            className="w-full"
            iconRight={ArrowRight}
            onClick={() => navigate('/dashboard')}
          >
            Enter Dashboard
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 p-4 flex items-start gap-3">
            <MailCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 leading-relaxed">
              We sent a 6-digit verification code to{' '}
              <span className="font-mono-num text-white font-medium">{email}</span>. Enter it below or use the pre-filled preview code.
            </div>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            <InputField
              label="6-Digit Verification Code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              error={error}
              maxLength={6}
              className="font-mono-num"
              placeholder="482910"
            />
            <Button type="submit" variant="primary" className="w-full" iconRight={ArrowRight}>
              Verify & Continue
            </Button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
            <button
              type="button"
              disabled={cooldown > 0}
              onClick={handleResend}
              className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification code'}
            </button>
            <Link to="/login" className="text-slate-400 hover:text-white">
              Back to Sign In
            </Link>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
