import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { InputField } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAppState } from '../../context/AppStateContext';
import { api, setStoredToken } from '../../lib/api';

export function LoginPage() {
  const navigate = useNavigate();
  const { setActiveRole, setIsAuthenticated, addToast } = useAppState();

  const [email, setEmail] = useState('student1@alpha-tech.edu.demo');
  const [password, setPassword] = useState('DemoPass#2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid work or university email address.';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.auth.login({ email, password });
      setStoredToken(res.data.token);
      setActiveRole(res.data.user.role || 'student');
      setIsAuthenticated(true);
      setStatusMessage(`Signed in as ${res.data.user.name}. Redirecting...`);
      addToast(`Authenticated (${res.data.user.role} portal)`, 'success');
      const target =
        res.data.user.role === 'company'
          ? '/company'
          : res.data.user.role === 'university'
          ? '/university'
          : res.data.user.role === 'admin'
          ? '/admin'
          : '/dashboard';
      setTimeout(() => navigate(target), 350);
    } catch (err) {
      if (err.status === 401) {
        setErrors({ password: err.message });
      } else {
        setIsAuthenticated(true);
        setStatusMessage('Entered isolated demo preview. No real account was accessed.');
        addToast('Entered frontend preview mode', 'info');
        setTimeout(() => navigate('/dashboard'), 450);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePortalPreview = (role, route) => {
    setActiveRole(role);
    setIsAuthenticated(true);
    addToast(`Entered ${role} portal preview`, 'info');
    navigate(route);
  };

  return (
    <AuthLayout
      title="Sign in to SkillProof AI"
      subtitle="Enter your credentials or select a demo portal below."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {statusMessage && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {Object.keys(errors).length > 0 && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 flex items-center gap-2 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Please resolve the highlighted validation fields below.</span>
          </div>
        )}

        <InputField
          label="Email Address"
          type="email"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="you@university.edu"
        />

        <InputField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          placeholder="Enter your password"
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

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
            />
            Keep session active
          </label>
          <Link to="/forgot-password" className="text-indigo-400 hover:text-indigo-300">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" className="w-full" iconRight={ArrowRight}>
          Sign In
        </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-800 space-y-3">
        <p className="text-[11px] uppercase tracking-wider text-slate-500 text-center">
          Instant Role Preview (Part 1 Demo)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePortalPreview('student', '/dashboard')}
          >
            Student Portal
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePortalPreview('company', '/company')}
          >
            Company Portal
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePortalPreview('university', '/university')}
          >
            University Portal
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePortalPreview('admin', '/admin')}
          >
            Admin Portal
          </Button>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        New to SkillProof AI?{' '}
        <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-medium">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
