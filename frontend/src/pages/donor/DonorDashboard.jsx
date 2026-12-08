import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Building2,
  Download,
  Printer,
  FileCheck,
  ArrowRight,
  ExternalLink,
  Receipt
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export function DonorDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeReceipt, setActiveReceipt] = useState(null);

  useEffect(() => {
    loadMyDonations();
  }, []);

  const loadMyDonations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/donations/me');
      setDonations(res.data?.data || []);
    } catch (err) {
      console.warn('Could not fetch donor history', err);
    } finally {
      setLoading(false);
    }
  };

  const totalDonatedCents = donations.reduce((acc, d) => acc + (d.amount || 0), 0);
  const totalDonatedFormatted = (totalDonatedCents / 100).toLocaleString();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-[#f8faf9] to-[#edf4f0] font-sans pb-16">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between z-40 shadow-xs">
        <div onClick={() => navigate('/')} className="flex items-center gap-2 cursor-pointer select-none">
          <div className="w-8 h-8 rounded-xl bg-[#0d6e64] flex items-center justify-center text-white font-bold">
            <Heart className="w-4 h-4 fill-white" />
          </div>
          <span className="text-lg font-extrabold text-slate-800">CareFund</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="text-xs font-bold text-slate-700 hover:text-[#0d6e64] px-3 py-1.5 transition-colors cursor-pointer"
          >
            Explore Campaigns
          </button>
          <button
            onClick={() => navigate('/patient/welcome')}
            className="px-3.5 py-1.5 rounded-xl bg-[#0d6e64] text-white text-xs font-bold hover:bg-[#0a574f] cursor-pointer"
          >
            Start Campaign
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="pt-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-8 text-left">
        <div>
          <span className="text-xs font-bold text-[#0d6e64] uppercase tracking-wider">Donor Impact Center</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            My Contributions & Tax Certificates
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            All your donations are held in regulated hospital escrow (BR-03) and qualify for Section 80G tax deductions.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-2xs">
            <p className="text-xs font-semibold text-slate-500">Total Funds Given to Escrow</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0d6e64] mt-1">₹{totalDonatedFormatted}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Direct to hospital accounts</p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-2xs">
            <p className="text-xs font-semibold text-slate-500">Patients Supported</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{donations.length}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Critical care admissions</p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-2xs">
            <p className="text-xs font-semibold text-slate-500">Section 80G Tax Benefit</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">100% Valid</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Instant tax receipts</p>
          </div>
        </div>

        {/* Donations Table / Cards */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900">Donation History & 80G Receipts</h3>
            <span className="text-xs font-semibold text-slate-400">{donations.length} Records</span>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400 py-8 text-center animate-pulse">Loading your donation records...</p>
          ) : donations.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Receipt className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No donations recorded yet</p>
              <p className="text-xs text-slate-400">Support a verified patient campaign to receive your first tax certificate.</p>
              <button
                onClick={() => navigate('/')}
                className="py-2 px-5 rounded-xl bg-[#0d6e64] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Browse Campaigns
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {donations.map((d) => (
                <div key={d._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {d.campaignId?.beneficiaryName || 'Patient'}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Escrow Deposited
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Hospital: <strong>{d.campaignId?.hospitalName || 'Partner Hospital'}</strong> · Date: {new Date(d.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400">
                      Receipt No: {d.taxReceiptNumber} · Ref: {d.transactionRef}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-base font-bold text-[#0d6e64]">
                        ₹{(d.amount / 100).toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400 block capitalize">{d.paymentMethod}</span>
                    </div>

                    <button
                      onClick={() => setActiveReceipt(d)}
                      className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5 text-teal-700" />
                      <span>80G Receipt</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Tax Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-left space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">80G Donation Tax Receipt</h3>
              </div>
              <button
                onClick={() => setActiveReceipt(null)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-[#f8faf9] border border-slate-200/90 text-xs space-y-3 font-mono">
              <div className="flex justify-between text-[11px] pb-2 border-b border-slate-200">
                <span className="text-slate-400">Receipt No:</span>
                <span className="font-bold text-emerald-800">{activeReceipt.taxReceiptNumber}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Transaction ID:</span>
                <span className="font-bold text-slate-800">{activeReceipt.transactionRef}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Beneficiary Patient:</span>
                <span className="font-bold text-slate-800">{activeReceipt.campaignId?.beneficiaryName || 'Patient'}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Treating Hospital:</span>
                <span className="font-bold text-slate-800">{activeReceipt.campaignId?.hospitalName || 'Hospital'}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Donation Amount:</span>
                <span className="font-bold text-emerald-700 text-sm">₹{(activeReceipt.amount / 100).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Date & Time:</span>
                <span className="font-bold text-slate-800">{new Date(activeReceipt.createdAt).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
              <button
                onClick={() => setActiveReceipt(null)}
                className="flex-1 py-3 px-4 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white text-xs font-bold cursor-pointer text-center"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
