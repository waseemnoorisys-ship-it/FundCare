import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../../components/PublicNavbar';
import { PublicFooter } from '../../components/PublicFooter';
import { 
  Heart, ShieldCheck, Hospital, Users, CheckCircle2, 
  ArrowRight, FileText, Banknote, Smartphone, Clock, Sparkles
} from 'lucide-react';

export function HowItWorksPage() {
  const [activeTab, setActiveTab] = useState('patient'); // 'patient' or 'donor'

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white py-16 px-4 sm:px-8 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Complete Transparency Blueprint</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            How CareFund Direct Escrow Works
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Whether you are raising money for a critically ill family member or donating to save a child's life, our direct hospital settlement guarantees zero fraud, zero deduction, and total accountability.
          </p>

          {/* Audience Switcher */}
          <div className="pt-6 flex justify-center">
            <div className="bg-slate-800/90 p-1.5 rounded-full border border-slate-700 flex items-center gap-1 shadow-inner">
              <button
                onClick={() => setActiveTab('patient')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'patient'
                    ? 'bg-[#00a296] text-white shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                For Patients & Families (Raising Funds)
              </button>
              <button
                onClick={() => setActiveTab('donor')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'donor'
                    ? 'bg-[#00a296] text-white shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                For Donors (Giving with Impact)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Flow Steps */}
      <section className="py-16 px-4 sm:px-8 max-w-6xl mx-auto flex-1">
        {activeTab === 'patient' ? (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-extrabold text-[#00a296] uppercase tracking-wider">Patient Journey</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Get Medical Funding in 4 Simple Steps
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Zero paperwork delays. Zero upfront registration costs. 100% focused on saving your loved one.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
              {/* Step 1 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-teal-100 text-[#00a296] font-black text-sm flex items-center justify-center mb-4">
                  1
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Create Fundraiser</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  Log in with your mobile OTP. Share who needs help, their medical condition, and the treating hospital name.
                </p>
                <div className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-1.5 rounded-lg">
                  Takes less than 3 minutes
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-teal-100 text-[#00a296] font-black text-sm flex items-center justify-center mb-4">
                  2
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Upload Hospital Estimate</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  Snap photos of the doctor's prescription, hospital estimate certificate, or admission letter. Our clinical desk checks authenticity within 4 hours.
                </p>
                <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Clinical Hash Verification</span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-teal-100 text-[#00a296] font-black text-sm flex items-center justify-center mb-4">
                  3
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Share on WhatsApp</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  Your fundraiser goes live with an official verified badge. Share one-click WhatsApp links with friends, family, and social communities.
                </p>
                <div className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-lg">
                  Instant UPI & Card Acceptance
                </div>
              </div>

              {/* Step 4 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-teal-100 text-[#00a296] font-black text-sm flex items-center justify-center mb-4">
                  4
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Direct Hospital Payout</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  When surgery or pharmacy bills are due, CareFund disburses the funds directly to the hospital's verified account.
                </p>
                <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg flex items-center gap-1">
                  <Hospital className="w-3.5 h-3.5" />
                  <span>0% Fee • Zero Middlemen</span>
                </div>
              </div>
            </div>

            {/* Patient CTA */}
            <div className="mt-12 text-center">
              <Link
                to="/patient/login"
                className="bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-sm px-8 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2"
              >
                <span>Start Your Patient Fundraiser Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-extrabold text-[#00a296] uppercase tracking-wider">Donor Experience</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Give with 100% Certainty and Direct Impact
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Your generosity should heal patients, not get swallowed by transaction cuts or unverified claims.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
              {/* Donor Step 1 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-[#ff5a5f] font-black text-sm flex items-center justify-center mb-4">
                  1
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Discover Verified Patients</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  Browse real medical emergencies filtered by pediatric care, cancer therapy, emergency ICU trauma, and organ transplant.
                </p>
                <div className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-1.5 rounded-lg">
                  Every case hospital-verified
                </div>
              </div>

              {/* Donor Step 2 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-[#ff5a5f] font-black text-sm flex items-center justify-center mb-4">
                  2
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Give in Seconds</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  Donate securely using dynamic UPI QR codes (GPay, PhonePe, Paytm) or debit/credit cards with instant confirmation.
                </p>
                <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                  256-Bit Bank-Grade Encryption
                </div>
              </div>

              {/* Donor Step 3 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-[#ff5a5f] font-black text-sm flex items-center justify-center mb-4">
                  3
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Instant 80G Tax Receipt</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  Receive an automated Section 80G tax exemption certificate straight to your registered email and donor dashboard.
                </p>
                <div className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-lg flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>50% Tax Exemption Claim</span>
                </div>
              </div>

              {/* Donor Step 4 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative flex flex-col">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-[#ff5a5f] font-black text-sm flex items-center justify-center mb-4">
                  4
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Track Patient Recovery</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">
                  Follow the hospital bills cleared with your contribution and receive recovery milestones and discharge photos.
                </p>
                <div className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-1.5 rounded-lg">
                  100% Escrow Transparency
                </div>
              </div>
            </div>

            {/* Donor CTA */}
            <div className="mt-12 text-center">
              <Link
                to="/"
                className="bg-[#ff5a5f] hover:bg-[#e0484d] text-white font-extrabold text-sm px-8 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2"
              >
                <span>Browse Verified Cases to Support</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Visual Escrow Flow Diagram */}
        <div id="hospital-escrow" className="mt-20 bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-10">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">
              Zero Leakage Guarantee
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              The CareFund Direct Hospital Escrow Architecture
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Why our funds can never be misused by middlemen, relatives, or unauthorized agents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center items-center">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 bg-teal-100 text-[#00a296] rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">1. Donor Contribution</h4>
              <p className="text-xs text-slate-500 mt-1">Donors give via UPI or Stripe Card. Money enters our monitored Escrow Bank Vault.</p>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="text-[#00a296] font-extrabold text-xs bg-teal-100/60 px-3 py-1 rounded-full border border-teal-200">
                🔒 Locked in RBI-Regulated Escrow
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-semibold">Strict 0% Personal Bank Policy</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Hospital className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">2. Hospital Settlement</h4>
              <p className="text-xs text-slate-500 mt-1">Direct wire transfer to the hospital billing treasury upon receipt of verified IPD invoice.</p>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
