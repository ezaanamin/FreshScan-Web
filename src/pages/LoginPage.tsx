import React, { useState } from 'react';
import { Eye, EyeOff, Sparkles, Shield, Building2, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, Lock, X } from 'lucide-react';
import { AuthUser } from '../types/retail';
import { API_BASE_URL } from '../config';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setSuccessNotice(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Invalid email or password. Please try again.');
      }

      const data = await res.json();
      const authUser: AuthUser = {
        id: data.id,
        fullName: data.full_name,
        email: data.email,
        role: data.role || 'STORE_ADMIN',
        storeId: data.store_id,
        storeName: data.store_name,
        storeCode: data.store_code,
      };

      setSuccessNotice(`✓ Authenticated as ${authUser.fullName}`);
      setTimeout(() => {
        onLoginSuccess(authUser);
      }, 350);
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessNotice(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMessage('Please fill in your name, email, and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/send-verification-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          password: password,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Registration failed.');
      }

      setSuccessNotice('Account registered! Logging in...');
      const loginRes = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (loginRes.ok) {
        const data = await loginRes.json();
        const authUser: AuthUser = {
          id: data.id,
          fullName: data.full_name,
          email: data.email,
          role: data.role || 'STORE_ADMIN',
          storeId: data.store_id,
          storeName: data.store_name,
          storeCode: data.store_code,
        };
        onLoginSuccess(authUser);
      } else {
        setIsRegisterMode(false);
        setSuccessNotice('Account created. Please log in with your credentials.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to register account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#0B101B] text-white font-sans selection:bg-primary selection:text-slate-950">
      {/* LEFT SIDE: Futuristic Dark Glassmorphic Hero Panel */}
      <div className="relative w-full md:w-[50%] lg:w-[52%] bg-gradient-to-br from-[#0c1527] via-[#0e1c33] to-[#08101e] border-b md:border-b-0 md:border-r border-border p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden shadow-2xl">
        {/* Glowing Geometric Concentric Wireframe Curves (Matching reference design layout) */}
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <svg className="w-full h-full" viewBox="0 0 800 800" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M 120 180 C 340 120, 640 220, 720 540"
              stroke="#00B074"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d="M 100 240 C 380 180, 680 300, 740 640"
              stroke="#3B82F6"
              strokeWidth="2"
            />
            <path
              d="M 80 300 C 420 240, 720 380, 760 740"
              stroke="#00B074"
              strokeWidth="1.5"
            />
            <path
              d="M 60 360 C 460 300, 760 460, 780 840"
              stroke="#3B82F6"
              strokeWidth="2"
            />
            <circle cx="200" cy="200" r="180" stroke="#00B074" strokeWidth="1" strokeOpacity="0.3" />
            <circle cx="200" cy="200" r="280" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.2" />
            <circle cx="200" cy="200" r="380" stroke="#00B074" strokeWidth="1" strokeOpacity="0.15" />
          </svg>
        </div>

        {/* Ambient Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Branding Motif (Asterisk Icon matching reference design) */}
        <div className="relative z-10 pt-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary mb-8 shadow-lg shadow-primary/10">
            <svg
              className="w-8 h-8 text-primary"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
            </svg>
          </div>

          {/* Large Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Hello <br />
            FreshScan!
          </h1>

          {/* Subtitle / Value Proposition */}
          <p className="mt-6 text-text-secondary text-sm sm:text-base leading-relaxed max-w-md font-normal">
            Skip repetitive and manual sales-marketing tasks. Get highly productive through automation and save tons of time!
          </p>
        </div>

        {/* Middle Feature Highlights Pill */}
        <div className="relative z-10 my-8 flex flex-wrap gap-2.5">
          <span className="px-3.5 py-1.5 rounded-full bg-panel-light/70 backdrop-blur-md border border-border text-xs font-medium text-white flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> Edge Vision AI
          </span>
          <span className="px-3.5 py-1.5 rounded-full bg-panel-light/70 backdrop-blur-md border border-border text-xs font-medium text-white flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-primary" /> Multi-Store DB Isolation
          </span>
          <span className="px-3.5 py-1.5 rounded-full bg-panel-light/70 backdrop-blur-md border border-border text-xs font-medium text-white flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Two-Tier RBAC
          </span>
        </div>

        {/* Bottom Copyright */}
        <div className="relative z-10 pt-6 border-t border-border/80 text-xs text-text-muted font-normal flex items-center justify-between">
          <span>© 2026 FreshScan AI. All rights reserved.</span>
          <span className="font-mono text-[11px] text-primary">PostgreSQL Edge</span>
        </div>
      </div>

      {/* RIGHT SIDE: Dark Mode Glassmorphic Authentication Panel */}
      <div className="w-full md:w-[50%] lg:w-[48%] bg-panel p-8 sm:p-14 lg:p-20 flex flex-col justify-center relative">
        <div className="max-w-md w-full mx-auto space-y-7">
          {/* Top Brand Name */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-extrabold tracking-tight text-white">
                FreshScan
              </span>
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            </div>
            <span className="text-[11px] font-mono font-bold text-primary bg-primary/10 border border-primary/25 px-2.5 py-0.5 rounded-md">
              Enterprise v2.4
            </span>
          </div>

          {/* Form Header */}
          <div className="space-y-1.5">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              Welcome Back!
            </h2>
            <p className="text-xs text-text-secondary font-normal">
              Sign in with your enterprise credentials to access your retail workspace.
            </p>
          </div>

          {/* Alerts */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-danger/15 border border-danger/40 text-danger-light text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successNotice && (
            <div className="p-3.5 rounded-xl bg-primary/15 border border-primary/40 text-primary-light text-xs flex items-start gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
              <span>{successNotice}</span>
            </div>
          )}

          {/* Authentication Form with Dark Glass Minimalist Underline Style */}
          <form onSubmit={handleLogin} className="space-y-5">
            {isRegisterMode && (
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-text-secondary">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full pb-2.5 pt-1.5 px-0 bg-transparent border-b-2 border-border focus:border-primary text-sm text-white placeholder:text-text-muted focus:outline-none transition-colors"
                />
              </div>
            )}

            {/* Email Field with Underline Style */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-text-secondary">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@freshscan.io"
                  className="w-full pb-2.5 pt-1.5 px-0 bg-transparent border-b-2 border-border focus:border-primary text-sm text-white placeholder:text-text-muted focus:outline-none transition-colors font-mono text-[13px]"
                />
              </div>
            </div>

            {/* Password Field with Show/Hide Toggle */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-text-secondary">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pb-2.5 pt-1.5 px-0 bg-transparent border-b-2 border-border focus:border-primary text-sm text-white placeholder:text-text-muted focus:outline-none transition-colors pr-8"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1.5 text-text-muted hover:text-white transition-colors p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button (FreshScan Emerald Primary matching the rest of the UI) */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-6 rounded-xl bg-primary hover:bg-primary-hover text-slate-950 font-extrabold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                    Authenticating...
                  </span>
                ) : (
                  'Login Now'
                )}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};
