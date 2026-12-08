import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileEdit, PlusSquare, Heart, ArrowRight, ShieldCheck } from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';

export function WelcomePage() {
  const navigate = useNavigate();

  return (
    <PatientLayout>
      <div className="w-full max-w-[480px] bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-center animate-in fade-in duration-300">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-full text-xs font-semibold mb-4 shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Zero Personal Diversion · Direct to Hospital</span>
        </div>

        <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 mb-2 tracking-tight">
          Help for hospital bills, made simple
        </h1>
        <p className="text-sm text-slate-500 mb-8 leading-relaxed font-normal">
          We guide you step by step so your community can help pay for critical medical care.
        </p>

        {/* 3 Step Cards */}
        <div className="space-y-3.5 mb-8 text-left">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#f0f9f6] border border-[#e2f3ec] hover:border-[#c2e7da] transition-colors">
            <div className="w-11 h-11 rounded-xl bg-[#e0f2ec] flex items-center justify-center text-[#0d6e64] shrink-0 shadow-2xs">
              <FileEdit className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-800 block">
                Tell us what you need
              </span>
              <span className="text-[11px] text-slate-500">
                Answer simple questions about the patient and hospital
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#f0f9f6] border border-[#e2f3ec] hover:border-[#c2e7da] transition-colors">
            <div className="w-11 h-11 rounded-xl bg-[#e0f2ec] flex items-center justify-center text-[#0d6e64] shrink-0 shadow-2xs">
              <PlusSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-800 block">
                The hospital checks it
              </span>
              <span className="text-[11px] text-slate-500">
                Billing desk confirms admission and treatment estimate
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#f0f9f6] border border-[#e2f3ec] hover:border-[#c2e7da] transition-colors">
            <div className="w-11 h-11 rounded-xl bg-[#e0f2ec] flex items-center justify-center text-[#0d6e64] shrink-0 shadow-2xs">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-800 block">
                People help you
              </span>
              <span className="text-[11px] text-slate-500">
                Supporters contribute directly to hospital bills
              </span>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => navigate('/patient/login')}
          className="w-full py-4 px-6 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-semibold text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 group"
        >
          <span>Get started</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </PatientLayout>
  );
}
