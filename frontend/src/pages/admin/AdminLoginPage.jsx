import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import {
  Heart,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  KeyRound,
  Sparkles,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithTokens } = useAuth();

  // Credentials form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 2FA state
  const [requires2FA, setRequires2FA] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const from = location.state?.from?.pathname || '/admin/dashboard';

  // Step 1: Submit Email & Password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password
      });

      const data = res.data?.data || {};

      // Handle Admin Mandatory 2FA (AUTH-03)
      if (data.requires2FA) {
        setRequires2FA(true);
        setTempToken(data.tempToken);
        setTwoFactorCode(''); // Never pre-fill OTP for security
        setLoading(false);
        return;
      }

      // Direct login (if 2FA was bypassed)
      const { user, token, tokens } = data;
      const accessToken = token || tokens?.accessToken;
      const refreshToken = tokens?.refreshToken || token;

      if (!['super_admin', 'campaign_checker', 'finance'].includes(user?.role)) {
        setErrorMsg('Access denied. Your account does not have administrative permissions.');
        setLoading(false);
        return;
      }

      loginWithTokens({ accessToken, refreshToken }, user);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid administrative credentials.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Submit 2FA Code
  const handle2FASubmit = async (e) => {
    e.preventDefault();
    if (!twoFactorCode || twoFactorCode.trim().length !== 6) {
      setErrorMsg('Please enter a valid 6-digit authentication code.');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/admin/verify-code', {
        tempToken,
        code: twoFactorCode.trim()
      });

      const { user, tokens } = res.data?.data || {};
      const accessToken = tokens?.accessToken;
      const refreshToken = tokens?.refreshToken;

      if (!['super_admin', 'campaign_checker', 'finance'].includes(user?.role)) {
        setErrorMsg('Access denied. Your account does not have administrative permissions.');
        setLoading(false);
        return;
      }

      loginWithTokens({ accessToken, refreshToken }, user);
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid or expired 2FA code.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin.carefund@yopmail.com');
    setPassword('admin1234');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col items-center justify-center p-4 font-sans text-slate-100">
      {/* Brand Header */}
      <div className="text-center mb-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>CareFund Platform Administration</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#00a296] flex items-center justify-center text-white shadow-lg shadow-teal-500/30">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Care<span className="text-[#00a296]">Fund</span>
          </h1>
        </div>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Authorized personnel portal for medical case verifiers, escrow controllers, and system administrators.
        </p>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md relative">
        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!requires2FA ? (
          /* STEP 1: Email & Password Form */
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin.carefund@yopmail.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-400 focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00a296]/50 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-400 focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00a296]/50 transition-all"
                />
                {/* Password Visibility Eye Toggle Button */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-teal-400" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-xs py-3 rounded-xl shadow-md shadow-teal-500/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In to Admin Console</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* STEP 2: 2FA 6-Digit Code Verification */
          <form onSubmit={handle2FASubmit} className="space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="text-center space-y-1 pb-1">
              <div className="w-10 h-10 rounded-full bg-teal-500/10 text-teal-400 flex items-center justify-center mx-auto border border-teal-500/30">
                <KeyRound className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-black text-white">Two-Factor Authentication</h2>
              <p className="text-[11px] text-slate-400">
                Enter the 6-digit security code dispatched to <span className="text-slate-200 font-bold">{email}</span>.
              </p>
            </div>


            <div>
              <input
                type="text"
                required
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full text-center tracking-[0.5em] text-lg font-mono font-black py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00a296]/50 transition-all placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:text-slate-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || twoFactorCode.length !== 6}
              className="w-full bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-xs py-3 rounded-xl shadow-md shadow-teal-500/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Verifying Security Code...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify Code & Enter Admin Console</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setRequires2FA(false);
                setErrorMsg('');
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-white pt-2 flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Email & Password</span>
            </button>
          </form>
        )}

        {/* Demo Quick-Fill Pill */}
        {!requires2FA && (
          <div className="mt-6 pt-5 border-t border-slate-800 text-center">
            <button
              type="button"
              onClick={handleFillDemo}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-300 hover:text-teal-200 bg-teal-950/60 hover:bg-teal-900/60 border border-teal-700/50 px-3 py-1.5 rounded-full transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Use Demo Super Admin Credentials</span>
            </button>
          </div>
        )}
      </div>

      {/* Return to Public Platform */}
      <div className="mt-8 text-center text-xs text-slate-400">
        <a href="/" className="hover:text-white transition-colors">
          ← Return to Public CareFund Platform
        </a>
      </div>
    </div>
  );
}
