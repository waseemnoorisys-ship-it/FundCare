import React from 'react';
import { PublicNavbar } from '../../components/PublicNavbar';
import { PublicFooter } from '../../components/PublicFooter';
import { Scale, Hospital, AlertTriangle, ShieldCheck, FileCheck, HelpCircle } from 'lucide-react';

export function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] flex flex-col font-sans">
      <PublicNavbar />

      {/* Header */}
      <section className="bg-slate-900 text-white py-16 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold">
            <Scale className="w-3.5 h-3.5" />
            <span>Binding Platform Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Terms of Service & Hospital Escrow Rules
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            Please read these terms carefully before creating a fundraiser or contributing. CareFund operates under a strict direct-hospital disbursement charter.
          </p>
          <p className="text-xs text-slate-500">Last Revised: November 2026</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-14 px-4 sm:px-8 max-w-4xl mx-auto space-y-10 text-slate-700 leading-relaxed text-sm flex-1">
        {/* Core Rule */}
        <div className="bg-teal-50/70 p-6 sm:p-8 rounded-2xl border-2 border-[#00a296] shadow-sm space-y-3">
          <div className="flex items-center gap-3 text-[#00a296]">
            <Hospital className="w-6 h-6 shrink-0" />
            <h2 className="text-lg font-black text-slate-900">
              The 100% Direct Hospital Escrow Doctrine (Non-Negotiable)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-800 font-medium">
            Under no circumstances shall CareFund disburse donated funds to personal savings accounts, patient relatives, or third-party intermediaries.
          </p>
          <p className="text-xs text-slate-600">
            All raised funds are held safely in a regulated platform escrow account and released strictly via direct NEFT/RTGS wire transfer to the verified bank account of the registered hospital treating the patient upon generation of valid clinical invoices.
          </p>
        </div>

        {/* Section 2 */}
        <div id="anti-fraud" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-rose-600">
            <AlertTriangle className="w-6 h-6 shrink-0" />
            <h2 className="text-lg font-black text-slate-900">2. Campaign Creator Obligations & Anti-Fraud Declarations (BR-13)</h2>
          </div>
          <p>
            By submitting a medical campaign, the creator certifies that all medical records, doctor estimates, and patient photographs are genuine and unaltered.
          </p>
          <ul className="space-y-2 text-xs sm:text-sm pl-4 list-disc text-slate-600">
            <li><strong>Digital Document Fingerprinting:</strong> Uploaded medical documents are analyzed with digital hash signatures (BR-13) to prevent tampering, reuse across multiple campaigns, or digital forgery.</li>
            <li><strong>Criminal Liability:</strong> Submitting fake or fabricated medical certificates is a cognizable criminal offense under Sections 420 and 468 of the Indian Penal Code. Any suspicious submissions will be forwarded to legal authorities.</li>
            <li><strong>Hospital Verification Consent:</strong> The creator explicitly grants CareFund the authority to communicate with the hospital administration, treating physician, and billing department to verify diagnosis and invoices.</li>
          </ul>
        </div>

        {/* Section 3 */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-emerald-600">
            <ShieldCheck className="w-6 h-6 shrink-0" />
            <h2 className="text-lg font-black text-slate-900">3. 0% Platform Fee & Donation Rules</h2>
          </div>
          <p>
            CareFund charges a 0% platform fee on all medical fundraisers. 100% of the net funds received are directed toward the patient's medical bills. Payment gateway transaction charges (e.g. 1.8–2% charged by credit card networks or Stripe) are transparently absorbed or voluntary donor tips can offset them.
          </p>
          <p className="text-xs sm:text-sm text-slate-600">
            Donations once made and settled in the escrow vault are non-refundable once clinical hospital disbursements have commenced.
          </p>
        </div>

        {/* Section 4 */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-indigo-600">
            <FileCheck className="w-6 h-6 shrink-0" />
            <h2 className="text-lg font-black text-slate-900">4. Section 80G Tax Exemption Certificates</h2>
          </div>
          <p>
            Eligible donations made on CareFund qualify for up to 50% tax deduction under Section 80G of the Income Tax Act, 1961. Donors must provide a valid 10-digit PAN during donation to receive the statutory Form 10BE filing certificate.
          </p>
        </div>

        {/* Section 5 */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-slate-700">
            <HelpCircle className="w-6 h-6 shrink-0" />
            <h2 className="text-lg font-black text-slate-900">5. Surplus Funds Policy</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            If a patient's final hospital discharge invoice is lower than the amount raised in escrow, residual funds are preserved in escrow for up to 6 months for required post-operative medications, clinical follow-ups, or physiotherapy. If any balance remains thereafter, funds are re-allocated with donor/patient consent to another critical child or emergency case in the same hospital ward.
          </p>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
