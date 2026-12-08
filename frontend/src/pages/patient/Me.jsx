import React, { useState } from 'react';
import { Phone, MessageSquare, ChevronRight, LogOut, Trash2, ShieldCheck, CheckCircle } from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';
import { useAuth } from '../../context/AuthContext';

export function PatientMePage() {
  const { user, logout } = useAuth();
  const [showTerms, setShowTerms] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);

  return (
    <PatientLayout>
      <div className="w-full max-w-[480px] bg-white border border-slate-200/80 rounded-3xl p-7 sm:p-9 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-left space-y-6">
        {/* User Card */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 overflow-hidden shrink-0 border-2 border-white shadow-sm flex items-center justify-center text-white text-lg font-bold">
              {user?.name ? user.name[0] : 'P'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">{user?.name || 'Priya Sharma'}</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle className="w-3 h-3 text-emerald-600" /> Verified
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal mt-0.5">{user?.phone || '+91 98765 43210'}</p>
            </div>
          </div>
        </div>

        {/* Quick Assistance Box */}
        <div className="p-5 rounded-2xl bg-[#f8faf9] border border-slate-100/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-slate-800">Need Immediate Help?</p>
            <span className="text-[11px] text-teal-700 font-medium">24/7 Available</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <a
              href="tel:1800123456"
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-teal-50/50 border border-slate-200/80 text-teal-800 text-xs font-semibold flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer hover:border-teal-300"
            >
              <Phone className="w-3.5 h-3.5 text-teal-700" /> Call Support
            </a>
            <button
              onClick={() => setShowSupportModal(true)}
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-teal-50/50 border border-slate-200/80 text-teal-800 text-xs font-semibold flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer hover:border-teal-300"
            >
              <MessageSquare className="w-3.5 h-3.5 text-teal-700" /> Chat With Us
            </button>
          </div>
        </div>

        {/* Policy & Account Menu */}
        <div className="divide-y divide-slate-100 border-t border-b border-slate-100 text-xs font-medium text-slate-700">
          <button
            onClick={() => setShowTerms(true)}
            className="w-full py-4 flex items-center justify-between hover:text-slate-900 hover:pl-1 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
              <span className="font-semibold text-slate-800">Terms & Medical Data Privacy</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            onClick={logout}
            className="w-full py-4 flex items-center justify-between text-slate-700 hover:text-slate-900 hover:pl-1 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-colors" />
              <span className="font-semibold text-slate-800">Log out</span>
            </div>
          </button>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to delete your account? Per medical regulations, active hospital payouts remain protected.')) {
                alert('Account anonymization requested per GDPR/AUTH-11.');
                logout();
              }
            }}
            className="w-full py-4 flex items-center justify-between text-rose-600 hover:text-rose-700 hover:pl-1 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-4 h-4 text-rose-400 group-hover:text-rose-600 transition-colors" />
              <span className="font-semibold text-rose-600">Delete my account</span>
            </div>
          </button>
        </div>

        {/* Terms Dialog Modal */}
        {showTerms && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-slate-900">Privacy & Terms</h3>
              <p className="text-xs text-slate-600 leading-relaxed max-h-60 overflow-y-auto">
                CareFund protects medical documents under strict healthcare data security standards.
                Medical letters and hospital bills are verified solely with the treating hospital and are never sold or exposed publicly.
                All donations are remitted directly to the verified hospital merchant account.
              </p>
              <button
                onClick={() => setShowTerms(false)}
                className="w-full py-2.5 bg-[#0d6e64] text-white rounded-xl text-xs font-semibold hover:bg-[#0a574f]"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Chat Support Modal */}
        {showSupportModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-slate-900">CareFund Support Desk</h3>
              <p className="text-xs text-slate-600">
                Our medical verification team is active online. You can also write to us at <span className="font-semibold text-[#0d6e64]">support@carefund.org</span>.
              </p>
              <button
                onClick={() => setShowSupportModal(false)}
                className="w-full py-2.5 bg-[#0d6e64] text-white rounded-xl text-xs font-semibold hover:bg-[#0a574f]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
