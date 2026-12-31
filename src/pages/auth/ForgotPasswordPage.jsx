import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { InputField } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address associated with your account.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We will send a secure recovery link to your registered email."
    >
      {submitted ? (
        <div className="space-y-5">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-medium text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Recovery instructions dispatched (Preview)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              If an account exists for <span className="font-mono-num text-white">{email}</span>, a time-limited reset token has been generated.
            </p>
          </div>
          <Link to="/reset-password" className="block">
            <Button variant="primary" className="w-full" iconRight={ArrowRight}>
              Preview Reset Password Screen
            </Button>
          </Link>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="w-full text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            Try another email address
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <InputField
            label="Registered Email"
            type="email"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
            placeholder="you@university.edu"
          />
          <Button type="submit" variant="primary" className="w-full" iconRight={ArrowRight}>
            Send Reset Link
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-xs text-slate-400">
        Remembered your password?{' '}
        <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
          Back to Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
