import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';

export function GoalReachedPage() {
  const navigate = useNavigate();

  return (
    <PatientLayout>
      <div className="w-full max-w-[480px] bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-center animate-in fade-in duration-300">
        {/* Heart icon circle */}
        <div className="w-16 h-16 rounded-2xl bg-[#e6f4ea] text-[#137333] flex items-center justify-center mx-auto mb-4 border border-[#ceead6] shadow-xs">
          <Heart className="w-8 h-8 fill-current" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-1 tracking-tight">
          Thank you! Goal reached
        </h1>
        <p className="text-xs text-slate-500 mb-6 font-normal">
          Asha, 8 years · Heart surgery · City Care Hospital
        </p>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-3 gap-2.5 mb-8">
          <div className="p-4 rounded-2xl bg-[#f8faf9] border border-slate-100 text-center">
            <p className="text-base font-bold text-slate-900">$6,000</p>
            <p className="text-[11px] text-slate-500 font-medium">Total raised</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#e6f4ea] border border-[#ceead6] text-center shadow-2xs">
            <p className="text-base font-bold text-[#137333]">$6,000</p>
            <p className="text-[11px] text-[#137333] font-semibold">Paid to hospital</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#f8faf9] border border-slate-100 text-center">
            <p className="text-base font-bold text-slate-900">48</p>
            <p className="text-[11px] text-slate-500 font-medium">Helpers</p>
          </div>
        </div>

        {/* Reassurance Banner */}
        <div className="mb-6 p-3.5 rounded-2xl bg-[#f8faf9] border border-slate-100 flex items-center gap-2 text-left text-xs text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>The full \$6,000 was settled directly to City Care Hospital’s verified merchant account.</span>
        </div>

        <button
          onClick={() => navigate('/patient/home')}
          className="w-full py-4 px-6 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-semibold text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
        >
          <span>Back to Home</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </PatientLayout>
  );
}
