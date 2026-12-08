import React from 'react';
import { Heart, ShieldCheck, PhoneCall, Globe, ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function PatientNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const isAuthWelcome =
    location.pathname === '/patient/welcome' ||
    location.pathname === '/patient/login' ||
    location.pathname === '/patient/verify';
  const isMeActive = location.pathname === '/patient/me';
  const isHomeActive = !isMeActive && !isAuthWelcome;

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/70 px-4 sm:px-8 lg:px-12 flex items-center justify-between z-50 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      {/* Brand Logo - Links to Main Landing Page */}
      <div
        onClick={() => navigate('/')}
        className="flex items-center gap-2.5 cursor-pointer select-none group"
        title="Go to CareFund Main Website"
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0d6e64] to-[#0a574f] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
          <Heart className="w-4 h-4 fill-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-extrabold text-slate-800 tracking-tight font-sans leading-none">
            CareFund
          </span>
          <span className="text-[10px] text-teal-700 font-semibold tracking-wider uppercase mt-0.5">
            Medical Support
          </span>
        </div>
      </div>

      {/* Center Navigation Tabs: Home | Me */}
      {!isAuthWelcome && (
        <nav className="flex items-center gap-1 sm:gap-2 bg-slate-100/80 p-1 rounded-full border border-slate-200/60 shadow-inner">
          <button
            onClick={() => navigate('/patient/home')}
            className={`px-5 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              isHomeActive
                ? 'bg-white text-[#0d6e64] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => navigate('/patient/me')}
            className={`px-5 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              isMeActive
                ? 'bg-white text-[#0d6e64] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Me
          </button>
        </nav>
      )}

      {/* Right Trust & Support Signals */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Back to Main Website Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-300/80 hover:border-teal-300 rounded-full text-xs font-bold transition-all cursor-pointer shadow-2xs group"
          title="Return to Main Website Homepage"
        >
          <Globe className="w-3.5 h-3.5 text-teal-700 group-hover:rotate-12 transition-transform" />
          <span>Main Website</span>
        </button>

        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-full text-xs font-medium shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Direct Hospital Payouts</span>
        </div>

        <a
          href="tel:1800123456"
          className="flex items-center gap-1.5 px-3 py-1 bg-teal-50 hover:bg-teal-100/80 text-[#0d6e64] border border-teal-200/70 rounded-full text-xs font-semibold transition-colors cursor-pointer"
        >
          <PhoneCall className="w-3.5 h-3.5 text-[#0d6e64]" />
          <span className="hidden sm:inline">Helpdesk</span>
        </a>
      </div>
    </header>
  );
}

export function PatientLayout({ children, maxWidth = "max-w-6xl" }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-[#f8faf9] to-[#edf4f0] flex flex-col pt-16 relative overflow-x-hidden">
      {/* Subtle Background Glow Effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-80 bg-teal-100/30 blur-3xl pointer-events-none -z-10 rounded-full" />
      <PatientNavbar />
      <main className={`flex-1 w-full ${maxWidth} mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 z-10 flex flex-col items-center justify-start`}>
        {children}
      </main>
    </div>
  );
}
