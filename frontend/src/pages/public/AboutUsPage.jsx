import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../../components/PublicNavbar';
import { PublicFooter } from '../../components/PublicFooter';
import { 
  Heart, ShieldCheck, Hospital, Users, CheckCircle2, 
  ArrowRight, Award, Lock, Sparkles, TrendingUp, AlertCircle
} from 'lucide-react';

export function AboutUsPage() {
  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-900 via-[#0d6e64] to-[#00a296] text-white py-20 px-4 sm:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10 flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-teal-100 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>India's 100% Direct-to-Hospital Escrow Platform</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              No Patient Should Die Simply Because They Cannot Afford Treatment.
            </h1>
            <p className="text-base sm:text-lg text-teal-50/90 leading-relaxed max-w-2xl">
              CareFund was created to restore absolute trust to medical crowdfunding. Every rupee donated goes directly to hospital accounts for verified clinical care — never private pockets, zero platform commission.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                to="/patient/login"
                className="bg-[#ff5a5f] hover:bg-[#e0484d] text-white font-extrabold text-sm px-6 py-3.5 rounded-full shadow-lg shadow-rose-900/30 hover:scale-105 transition-all flex items-center gap-2"
              >
                <span>Start a Free Fundraiser</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/"
                className="bg-white/15 hover:bg-white/25 text-white font-bold text-sm px-6 py-3.5 rounded-full backdrop-blur-md border border-white/20 transition-all"
              >
                Explore Critical Cases
              </Link>
            </div>
          </div>

          <div className="flex-1 relative w-full max-w-md">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80"
                alt="Compassionate Medical Care"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
                <div className="flex items-center gap-2 text-xs font-bold bg-emerald-500/90 text-white px-3 py-1 rounded-full w-fit mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>100% Hospital Verified Escrow</span>
                </div>
                <p className="text-sm font-semibold">"CareFund settled the hospital bill directly in 48 hours for baby Anaya's cardiac surgery."</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Numbers */}
      <section className="bg-white border-y border-slate-200/80 py-10 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4">
            <p className="text-3xl sm:text-4xl font-black text-[#00a296]">₹4.8+ Cr</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Disbursed to Hospitals</p>
          </div>
          <div className="p-4">
            <p className="text-3xl sm:text-4xl font-black text-slate-800">1,240+</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Lives Saved & Recovered</p>
          </div>
          <div className="p-4">
            <p className="text-3xl sm:text-4xl font-black text-[#ff5a5f]">0%</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Platform Deduction Fee</p>
          </div>
          <div className="p-4">
            <p className="text-3xl sm:text-4xl font-black text-emerald-600">100%</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">Direct Hospital Settlement</p>
          </div>
        </div>
      </section>

      {/* Mission & The Problem We Solve */}
      <section className="py-16 px-4 sm:px-8 max-w-5xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-extrabold text-[#00a296] uppercase tracking-wider">The CareFund Doctrine</span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mt-2">
            Why Crowdfunding Needed to Change
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            In India, medical debt pushes 55 million citizens into poverty each year. Meanwhile, traditional platforms charge 5–8% fees, disburse donations into unverified personal bank accounts, and breed public skepticism. We rebuilt the system from first principles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Traditional Way */}
          <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 relative">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm mb-4">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>Other Crowdfunding Platforms</span>
            </div>
            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">✕</span>
                <span>Money transferred to personal savings accounts with zero spending tracking.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">✕</span>
                <span>5% to 8% platform cuts deducted from critical chemotherapy and ICU funds.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">✕</span>
                <span>Unverified medical estimates lead to donor skepticism and slow fundraising.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">✕</span>
                <span>Delayed payouts of weeks, risking patient survival during critical emergencies.</span>
              </li>
            </ul>
          </div>

          {/* The CareFund Way */}
          <div className="bg-teal-50/70 rounded-2xl p-6 sm:p-8 border border-teal-200 relative shadow-sm">
            <div className="flex items-center gap-2 text-[#00a296] font-bold text-sm mb-4">
              <ShieldCheck className="w-5 h-5 shrink-0 text-[#00a296]" />
              <span>The CareFund Escrow Guarantee</span>
            </div>
            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Direct Hospital Settlement:</strong> Funds never touch personal bank accounts; we wire directly to the hospital treasury.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>0% Platform Commission:</strong> Every single rupee donated goes directly towards patient recovery.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>4-Point Clinical Verification:</strong> IPD bills, treating doctor registration, bed validation & digital document hash.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Emergency ICU Dispatch:</strong> Real-time funds escrow guarantee within hours for life-saving interventions.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4 Pillars of Integrity */}
      <section className="bg-slate-50 py-16 px-4 sm:px-8 border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Our Four Pillars of Trust
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Every design decision in CareFund is architected to protect both donor generosity and patient dignity.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-[#00a296] flex items-center justify-center mb-4">
                <Hospital className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-2">Direct Hospital Escrow</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Money stays locked in our audited platform escrow account until the verified hospital bill is generated and cleared.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-2">Section 80G Tax Exemption</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                All eligible donations receive instant, legally valid tax exemption certificates directly to their donor portal and email.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-rose-100 text-[#ff5a5f] flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-2">0% Platform Fee</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                We do not profit from human suffering. Our operational costs are powered by voluntary donor tips and philanthropic grants.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-2">Digital Hash Integrity (BR-13)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hospital discharge estimates and bills are cryptographically fingerprinted to prevent alteration or double-funding.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Hospital Partnership Quote */}
      <section className="py-16 px-4 sm:px-8 max-w-4xl mx-auto text-center">
        <div className="w-14 h-14 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center mx-auto mb-4 text-[#00a296]">
          <Heart className="w-7 h-7 fill-[#00a296]" />
        </div>
        <blockquote className="text-lg sm:text-xl font-medium text-slate-800 italic leading-relaxed">
          "CareFund's direct escrow mechanism is revolutionary for hospital administrators. We receive direct confirmation of funds before surgery, meaning treatments are never halted due to family cash shortages."
        </blockquote>
        <div className="mt-4">
          <p className="font-bold text-slate-900 text-sm">Dr. Rajeshwari Swaminathan</p>
          <p className="text-xs text-slate-500">Chief Medical Officer & Pediatric Surgeon, Atlas Healthcare</p>
        </div>
      </section>

      {/* CTA Box */}
      <section className="bg-gradient-to-r from-teal-800 to-[#00a296] text-white py-14 px-4 sm:px-8 mb-0">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-2xl sm:text-4xl font-black">
            Have a Loved One Facing Urgent Surgery?
          </h2>
          <p className="text-teal-100 text-sm sm:text-base max-w-xl mx-auto">
            Create a campaign in under 3 minutes with your phone number. Our medical verification team will coordinate directly with your hospital.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to="/patient/login"
              className="bg-[#ff5a5f] hover:bg-[#e0484d] text-white font-extrabold text-sm px-7 py-3.5 rounded-full shadow-lg transition-all"
            >
              Start a Medical Fundraiser Now
            </Link>
            <Link
              to="/contact"
              className="bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-6 py-3.5 rounded-full backdrop-blur-md border border-white/30 transition-all"
            >
              Speak to Emergency Desk
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
