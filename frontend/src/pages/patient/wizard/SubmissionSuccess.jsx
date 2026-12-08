import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { PatientLayout } from '../../../components/PatientLayout';

export function SubmissionSuccessPage() {
  const navigate = useNavigate();

  return (
    <PatientLayout>
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-10 shadow-xs text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Sent to the hospital
        </h1>
        <p className="text-sm text-slate-500 mb-8">
          We will tell you when they reply
        </p>

        <button
          onClick={() => navigate('/patient/home')}
          className="w-full py-3.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium shadow-xs transition-colors cursor-pointer"
        >
          Go to home
        </button>
      </div>
    </PatientLayout>
  );
}
