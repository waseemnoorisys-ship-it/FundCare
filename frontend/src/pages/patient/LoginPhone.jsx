import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export function LoginPhonePage() {
  const navigate = useNavigate();
  const { loginWithTokens } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please provide both email and password.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (mode === 'signup') {
        // Patient Registration via Email + Password
        const res = await api.post('/auth/patient/signup', {
          name: name.trim(),
          email: email.trim(),
          password
        });
        const { tokens, user } = res.data.data;
        loginWithTokens(tokens, user);
        navigate('/patient/wizard/step-1');
      } else {
        // Patient Login via Email + Password
        const res = await api.post('/auth/login', {
          email: email.trim(),
          password
        });
        const { tokens, user } = res.data.data;
        loginWithTokens(tokens, user);

        // Check if patient already has a campaign
        try {
          const campRes = await api.get('/campaigns/me');
          if (campRes.data?.data) {
            navigate('/patient/home');
          } else {
            navigate('/patient/wizard/step-1');
          }
        } catch {
          navigate('/patient/wizard/step-1');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PatientLayout>
      <div className="w-full max-w-[480px] bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-left animate-in fade-in duration-300">
        {/* Toggle Mode Pills */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Create Fundraiser Account
          </button>
        </div>

        <h1 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">
          {mode === 'login' ? 'Welcome Back' : 'Start Your Fundraiser'}
        </h1>
        <p className="text-xs text-slate-500 mb-6 font-normal">
          {mode === 'login'
            ? 'Sign in to manage your medical campaign and view live donations.'
            : 'Register in 30 seconds to raise funds for medical treatment at 0% fee.'}
        </p>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Ramesh Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Enter password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-full bg-[#00a296] hover:bg-[#00877d] text-white font-extrabold text-xs sm:text-sm transition-all cursor-pointer shadow-md shadow-teal-500/20 flex items-center justify-center gap-2 mt-2"
          >
            <span>{loading ? 'Processing...' : mode === 'login' ? 'Sign In to Campaign' : 'Create Account & Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>100% Secure & Encrypted · Zero SMS Friction</span>
        </div>
      </div>
    </PatientLayout>
  );
}
export default LoginPhonePage;
