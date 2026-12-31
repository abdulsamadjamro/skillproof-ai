import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, GraduationCap, Building2 } from 'lucide-react';
import { AuthLayout, PasswordStrengthMeter, evaluatePasswordStrength } from './AuthLayout';
import { InputField } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAppState } from '../../context/AppStateContext';
import { api, setStoredToken } from '../../lib/api';

export function SignupPage() {
  const navigate = useNavigate();
  const { setActiveRole, addToast } = useAppState();

  const [accountType, setAccountType] = useState('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }
    const strength = evaluatePasswordStrength(password);
    if (strength.score < 2) {
      next.password = 'Choose a stronger password (at least 8 characters with mixed types).';
    }
    if (!acceptedTerms) {
      next.terms = 'Please acknowledge the preview terms to continue.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const res = await api.auth.register({
        name: fullName,
        email,
        password,
        role: accountType,
      });
      setStoredToken(res.data.token);
      setActiveRole(accountType);
      addToast('Account registered! Please verify your email.', 'success');
      navigate('/verify-email', {
        state: {
          email,
          accountType,
          devToken: res.data.devVerificationToken,
        },
      });
    } catch (err) {
      if (err.status === 400) {
        setErrors({ email: err.message });
      } else {
        setActiveRole(accountType);
        addToast('Account initialized in preview mode. Please verify email.', 'info');
        navigate('/verify-email', { state: { email, accountType } });
      }
    }
  };

  return (
    <AuthLayout
      title="Create your SkillProof account"
      subtitle="Join the verified career intelligence & collaboration network."
    >
      <div className="grid grid-cols-3 gap-2 mb-5">
        {[
          { id: 'student', label: 'Student', icon: GraduationCap },
          { id: 'company', label: 'Company', icon: Building2 },
          { id: 'university', label: 'University', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = accountType === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setAccountType(item.id)}
              className={`flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-600/20 border-indigo-500/50 text-white'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 text-indigo-400" />
              {item.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <InputField
          label="Full Name"
          icon={User}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          placeholder="Jordan Rivera"
        />

        <InputField
          label={accountType === 'student' ? 'University or Personal Email' : 'Work Email'}
          type="email"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="name@organization.edu"
        />

        <div>
          <InputField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            placeholder="Create a strong password"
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

        <div>
          <label className="inline-flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
            />
            <span>
              I agree to the SkillProof AI Terms of Service and acknowledge this is a Part 1 frontend preview.
            </span>
          </label>
          {errors.terms && <p className="text-xs text-rose-400 mt-1">{errors.terms}</p>}
        </div>

        <Button type="submit" variant="primary" className="w-full" iconRight={ArrowRight}>
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
