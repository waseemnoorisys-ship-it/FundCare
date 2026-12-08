import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShieldCheck, Lock, Hospital, CheckCircle2, Phone, Mail, Award } from 'lucide-react';

export function PublicFooter() {
  const navigate = useNavigate();

  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: CareFund Mission */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#00a296] flex items-center justify-center text-white shadow-sm">
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                Care<span className="text-[#00a296]">Fund</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm mb-4">
              CareFund is India's direct-to-hospital medical crowdfunding platform. We ensure 100% of donations are paid strictly to verified hospital bank accounts with 0% platform fee.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[11px] text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Certified Section 80G Tax Exemption</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-teal-300">
                <Hospital className="w-4 h-4 shrink-0" />
                <span>100% Direct Hospital Escrow Settlement</span>
              </div>
            </div>
          </div>

          {/* Col 2: Platform & Trust */}
          <div>
            <p className="font-extrabold text-white text-xs uppercase tracking-wider mb-3">Platform & Trust</p>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About CareFund Mission
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How Direct Escrow Works
                </Link>
              </li>
              <li>
                <Link to="/how-it-works#hospital-escrow" className="hover:text-white transition-colors">
                  0% Platform Fee Doctrine
                </Link>
              </li>
              <li>
                <Link to="/patient/login" className="hover:text-white transition-colors">
                  Start a Free Medical Fundraiser
                </Link>
              </li>
              <li>
                <Link to="/donor/login" className="hover:text-white transition-colors">
                  Donor 80G Tax Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Governance */}
          <div>
            <p className="font-extrabold text-white text-xs uppercase tracking-wider mb-3">Legal & Governance</p>
            <ul className="space-y-2">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy & Patient Confidentiality
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms of Service & Escrow Rules
                </Link>
              </li>
              <li>
                <Link to="/terms#anti-fraud" className="hover:text-white transition-colors">
                  Anti-Fraud & Hash Verification (BR-13)
                </Link>
              </li>
              <li>
                <Link to="/privacy#donor-anonymity" className="hover:text-white transition-colors">
                  Donor Anonymity Protections
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Hospital Partnership Onboarding
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Safe Payments & Emergency Helpline */}
          <div>
            <p className="font-extrabold text-white text-xs uppercase tracking-wider mb-3">24/7 Patient Emergency</p>
            <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700 mb-4">
              <p className="text-[11px] text-slate-300 font-bold flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                ICU Emergency Helpline:
              </p>
              <a href="tel:18001234567" className="text-white font-extrabold text-sm tracking-wide hover:text-emerald-400 transition-colors">
                1800-123-4567 (Toll-Free)
              </a>
              <p className="text-[10px] text-slate-400 mt-1">Average verification response &lt; 15 mins</p>
            </div>

            <p className="text-[11px] text-slate-400 mb-2 font-semibold">Safe & Encrypted Escrow Gateways:</p>
            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-300">
              <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">UPI / QR</span>
              <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">Stripe Card</span>
              <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">Visa / Mastercard</span>
              <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">NetBanking</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} CareFund Technologies Ltd. All rights reserved. 100% Direct-to-Hospital Disbursement Guarantee.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-slate-300 transition-colors">Terms of Service</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-slate-300 transition-colors">Emergency Desk</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
