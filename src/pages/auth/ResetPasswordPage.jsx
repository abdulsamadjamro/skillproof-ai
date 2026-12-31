import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowRight } from 'lucide-react';
import { AuthLayout, PasswordStrengthMeter, evaluatePasswordStrength } from './AuthLayout';
import { InputField } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (evaluatePasswordStrength(password).score < 2) {
      next.password = 'Password must be at least 8 characters and include mixed character types.';
    }
    if (confirm !== password) {
      next.confirm = 'Passwords do not match.';
    }
    setErrors(next);
    if (Object.keys(next).length === 0) {
      setDone(true);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong, unique password to protect your verified credentials."
    >
      {done ? (
        <div className="space-y-5">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-300 font-medium text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Password updated (Frontend Preview)
            </div>
            <p className="text-xs text-slate-300">
              Your password reset flow completed cleanly. You may now sign in.
            </p>
          </div>
          <Link to="/login" className="block">
            <Button variant="primary" className="w-full" iconRight={ArrowRight}>
              Continue to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <InputField
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              placeholder="Enter new password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <PasswordStrengthMeter password={password} />
          </div>

          <InputField
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={errors.confirm}
            placeholder="Re-enter new password"
          />

          <Button type="submit" variant="primary" className="w-full" iconRight={ArrowRight}>
            Update Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
