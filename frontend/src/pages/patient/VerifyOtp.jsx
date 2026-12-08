import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export function VerifyOtpPage() {
  const navigate = useNavigate();
  const { loginWithTokens } = useAuth();
  const phone = sessionStorage.getItem('login_phone') || '+91 98765 43210';
  const devCode = sessionStorage.getItem('dev_otp') || '';

  const [otp, setOtp] = useState(['4', '8', '', '']);
  const [countdown, setCountdown] = useState(42);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    if (devCode && devCode.length === 4) {
      setOtp(devCode.split(''));
    }
  }, [devCode]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown(c => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [countdown]);

  const handleChange = (idx, val) => {
    if (/^\d?$/.test(val)) {
      const updated = [...otp];
      updated[idx] = val;
      setOtp(updated);
      if (val && idx < 3) {
        inputRefs[idx + 1].current?.focus();
      }
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs[idx - 1].current?.focus();
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      const res = await api.post('/auth/patient/request-code', { phone });
      if (res.data?.data?.devCode) {
        sessionStorage.setItem('dev_otp', res.data.data.devCode);
        setOtp(res.data.data.devCode.split(''));
      }
      setCountdown(45);
      setError('');
    } catch (err) {
      setError('Failed to resend code');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const fullCode = otp.join('');
    if (fullCode.length !== 4) {
      setError('Please enter the complete 4-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/auth/patient/verify-code', {
        phone,
        code: fullCode,
        guardianConfirmed: false,
        device: 'Web Browser'
      });

      const { tokens, user } = res.data.data;
      loginWithTokens(tokens, user);

      const homeRes = await api.get('/patients/me/home');
      if (!homeRes.data.data?.profileCompleted) {
        navigate('/patient/about-you');
      } else {
        navigate('/patient/home');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PatientLayout>
      <div className="w-full max-w-[480px] bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-left animate-in fade-in duration-300">
        <h1 className="text-2xl font-bold text-slate-900 mb-1 tracking-tight">Enter the 4-digit code</h1>
        <p className="text-sm text-slate-500 mb-6">Sent to {phone}</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          {/* 4 Pin Inputs with active green border matching screenshot */}
          <div className="flex items-center justify-between gap-3">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={inputRefs[idx]}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className={`w-16 h-16 text-center text-2xl font-semibold text-slate-800 rounded-2xl outline-none transition-all ${
                  digit 
                    ? 'border-2 border-[#0d6e64] bg-white' 
                    : 'border border-slate-200 bg-white focus:border-[#0d6e64]'
                }`}
                autoFocus={idx === 2}
              />
            ))}
          </div>

          <div className="text-xs text-slate-500 text-left">
            <span>
              {countdown > 0 ? `Send a new code in 0:${countdown < 10 ? `0${countdown}` : countdown}` : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-[#0d6e64] font-semibold hover:underline cursor-pointer"
                >
                  Resend code now
                </button>
              )}
            </span>
          </div>

          {/* Consent Checkbox Box matching screenshot */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#f8faf9] border border-slate-100">
            <div className="w-5 h-5 rounded-md bg-[#0d6e64] text-white flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </div>
            <span className="text-xs text-slate-600 leading-relaxed">
              I agree to the Terms and Privacy rules. The hospital can see my papers.
            </span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] disabled:opacity-50 text-white font-semibold shadow-xs transition-colors cursor-pointer"
          >
            {loading ? 'Verifying...' : 'Continue'}
          </button>
        </form>
      </div>
    </PatientLayout>
  );
}
