import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export function DonorLoginPage() {
  const navigate = useNavigate();
  const { loginWithTokens } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Forgot Password Modal State (Industry-Standard 3-Step Flow)
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1 = enter email, 2 = verify OTP, 3 = set new password
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotError, setForgotError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isSignUp) {
        // Donor Registration (NGO-01)
        const res = await api.post('/auth/donor/signup', {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          phone: phone.trim()
        });

        const { tokens, user } = res.data.data;
        loginWithTokens(tokens, user);
        navigate('/donor/dashboard');
      } else {
        // Donor Login (AUTH-02)
        const res = await api.post('/auth/login', {
          email: email.trim().toLowerCase(),
          password
        });

        const { tokens, user } = res.data.data;
        loginWithTokens(tokens, user);
        navigate('/donor/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetOtp = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotMsg('');
    setForgotError('');
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail.trim().toLowerCase() });
      setForgotStep(2);
      const devCode = res.data?.data?.devCode;
      setForgotMsg(`6-digit code sent to ${forgotEmail}.${devCode ? ` (Dev Code: ${devCode})` : ''}`);
      if (devCode) setResetOtp(devCode);
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Could not send reset code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (resetOtp.trim().length !== 6) {
      setForgotError('Please enter the 6-digit verification code.');
      return;
    }
    setForgotLoading(true);
    setForgotMsg('');
    setForgotError('');
    try {
      await api.post('/auth/verify-reset-otp', {
        email: forgotEmail.trim().toLowerCase(),
        code: resetOtp.trim()
      });
      setForgotStep(3);
      setForgotMsg('Code verified! Please choose a new secure password.');
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Invalid or expired code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setForgotError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError('Passwords do not match. Please re-enter.');
      return;
    }
    setForgotLoading(true);
    setForgotError('');
    try {
      await api.post('/auth/reset-password', {
        email: forgotEmail.trim().toLowerCase(),
        code: resetOtp.trim(),
        newPassword
      });
      setShowForgotModal(false);
      setForgotStep(1);
      setEmail(forgotEmail);
      setPassword(newPassword);
      setSuccessMsg('Password reset successfully! Please sign in with your new password.');
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Reset failed. Code may be invalid or expired.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-[#f8faf9] to-[#edf4f0] flex flex-col font-sans">
      {/* Top Header */}
      <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between shadow-xs">
        <div onClick={() => navigate('/')} className="flex items-center gap-2 cursor-pointer select-none">
          <div className="w-8 h-8 rounded-xl bg-[#0d6e64] flex items-center justify-center text-white font-bold">
            <Heart className="w-4 h-4 fill-white" />
          </div>
          <span className="text-lg font-extrabold text-slate-800">CareFund</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 hidden sm:inline">Are you a patient?</span>
          <button
            onClick={() => navigate('/patient/login')}
            className="text-xs font-bold text-[#0d6e64] hover:underline cursor-pointer"
          >
            Patient Phone Login →
          </button>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(0,0,0,0.06)] space-y-6 text-left relative">
          {/* Header Title */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-full text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Section 80G Tax Exemption Portal</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isSignUp ? 'Create Donor Account' : 'Donor Sign In'}
            </h1>
            <p className="text-xs text-slate-500">
              {isSignUp
                ? 'Join thousands of supporters funding verified hospital surgeries'
                : 'Access your donation history and download official 80G tax receipts'}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl border border-slate-200/80 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(false);
                setError('');
              }}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                !isSignUp ? 'bg-white text-[#0d6e64] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(true);
                setError('');
              }}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                isSignUp ? 'bg-white text-[#0d6e64] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Register
            </button>
          </div>

          {/* Feedback Messages */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Patel"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="donor@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setShowForgotModal(true);
                    }}
                    className="text-[11px] text-teal-700 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number (Optional)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="+91 98765 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#0d6e64] to-[#0a574f] hover:from-[#0a574f] hover:to-[#08443e] text-white text-xs font-bold transition-all cursor-pointer shadow-sm hover:shadow flex items-center justify-center gap-2 group"
            >
              <span>{loading ? 'Authenticating...' : isSignUp ? 'Create Account & Access Dashboard' : 'Sign In to Donor Dashboard'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Trust Guarantees */}
          <div className="pt-2 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              100% Hospital Escrow · Direct Bank Payouts Only
            </p>
          </div>
        </div>
      </main>

      {/* Forgot Password OTP Modal (Industry-Standard 3-Step Flow) */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl text-left space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-50 text-[#0d6e64] flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">
                    {forgotStep === 1 && 'Reset Password'}
                    {forgotStep === 2 && 'Verify Security Code'}
                    {forgotStep === 3 && 'Choose New Password'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">Step {forgotStep} of 3</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowForgotModal(false);
                  setForgotStep(1);
                  setForgotError('');
                  setForgotMsg('');
                }}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer leading-none"
              >
                ×
              </button>
            </div>

            {forgotMsg && (
              <p className="text-xs text-teal-800 bg-teal-50 p-2.5 rounded-xl border border-teal-200">
                {forgotMsg}
              </p>
            )}

            {forgotError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{forgotError}</span>
              </div>
            )}

            {/* STEP 1: Enter Email */}
            {forgotStep === 1 && (
              <form onSubmit={handleRequestResetOtp} className="space-y-3">
                <p className="text-xs text-slate-500">
                  Enter your registered donor email address to receive a 6-digit OTP code:
                </p>
                <input
                  type="email"
                  required
                  placeholder="donor@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  {forgotLoading ? 'Sending Code...' : 'Send Verification Code →'}
                </button>
              </form>
            )}

            {/* STEP 2: Verify OTP Only */}
            {forgotStep === 2 && (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <p className="text-xs text-slate-500">
                  Enter the 6-digit verification code sent to <strong className="text-slate-700">{forgotEmail}</strong>:
                </p>
                <div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-bold text-center tracking-widest font-mono text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-400">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep(1);
                      setForgotError('');
                    }}
                    className="hover:underline text-teal-700 cursor-pointer"
                  >
                    ← Change email
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestResetOtp}
                    disabled={forgotLoading}
                    className="hover:underline text-teal-700 cursor-pointer"
                  >
                    Resend code
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  {forgotLoading ? 'Verifying...' : 'Verify Code →'}
                </button>
              </form>
            )}

            {/* STEP 3: Set New Password */}
            {forgotStep === 3 && (
              <form onSubmit={handleResetPassword} className="space-y-3">
                <p className="text-xs text-slate-500">
                  Code verified! Create a new password for your account:
                </p>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">New Password (min 6 chars)</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  {forgotLoading ? 'Updating Password...' : 'Save New Password & Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
