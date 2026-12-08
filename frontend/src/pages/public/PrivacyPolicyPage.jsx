import React from 'react';
import { PublicNavbar } from '../../components/PublicNavbar';
import { PublicFooter } from '../../components/PublicFooter';
import { ShieldCheck, Lock, EyeOff, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] flex flex-col font-sans">
      <PublicNavbar />

      {/* Header */}
      <section className="bg-slate-900 text-white py-16 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>DPDP Act 2023 & GDPR Compliant Medical Privacy</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Privacy Policy & Medical Confidentiality
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            At CareFund, safeguarding patient dignity, confidential diagnostic records, and donor personal information is our sacred legal obligation.
          </p>
          <p className="text-xs text-slate-500">Effective Date: November 2026 • Version 2.4</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-14 px-4 sm:px-8 max-w-4xl mx-auto space-y-10 text-slate-700 leading-relaxed text-sm flex-1">
        {/* Section 1 */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-[#00a296]">
            <ShieldCheck className="w-6 h-6" />
            <h2 className="text-lg font-black text-slate-900">1. Patient Medical Records & Diagnostic Confidentiality</h2>
          </div>
          <p>
            When a patient or their guardian creates a medical campaign, CareFund collects sensitive health data, including doctor prescriptions, clinical admission notes, pathological lab reports, and hospital cost estimates.
          </p>
          <ul className="space-y-2 text-xs sm:text-sm pl-4 list-disc text-slate-600">
            <li><strong>Encrypted Vault Storage:</strong> All medical documentation is stored in AES-256 encrypted hospital-grade storage partitions.</li>
            <li><strong>Strict Need-to-Know Access:</strong> Only our licensed clinical verification officers and the designated treating hospital's administration have access to unredacted medical histories.</li>
            <li><strong>Public Redaction:</strong> When patient stories are published, private identifiers (e.g., government ID numbers, personal phone numbers, and full residential addresses) are permanently masked from public view.</li>
          </ul>
        </div>

        {/* Section 2 */}
        <div id="donor-anonymity" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-[#ff5a5f]">
            <EyeOff className="w-6 h-6" />
            <h2 className="text-lg font-black text-slate-900">2. Donor Privacy & Anonymity Guarantees</h2>
          </div>
          <p>
            We deeply respect our donors' desire for privacy or humble giving.
          </p>
          <ul className="space-y-2 text-xs sm:text-sm pl-4 list-disc text-slate-600">
            <li><strong>Public Anonymity Toggle:</strong> Every donor can check the "Make donation anonymous" option. Your name will be rendered as <em>"Generous Well-Wisher"</em> across public leaderboards and campaign feeds.</li>
            <li><strong>No Commercial Data Selling:</strong> CareFund never sells, rents, or licenses donor email addresses or phone numbers to third-party marketing agencies or political campaigns.</li>
            <li><strong>PAN & Tax Compliance:</strong> If you request an 80G tax exemption receipt, your PAN (Permanent Account Number) is used solely for statutory reporting to the Income Tax Department of India.</li>
          </ul>
        </div>

        {/* Section 3 */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-indigo-600">
            <Lock className="w-6 h-6" />
            <h2 className="text-lg font-black text-slate-900">3. Payment Information Security & PCI-DSS</h2>
          </div>
          <p>
            CareFund does not store, process, or view full credit/debit card numbers or security CVVs on our servers.
          </p>
          <p className="text-xs sm:text-sm text-slate-600">
            All card transactions are tokenized and processed via Stripe (PCI-DSS Level 1 certified), and all UPI transactions are processed through NPCI-authorized banking gateways with bank-grade 256-bit SSL encryption.
          </p>
        </div>

        {/* Section 4 */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
            <h2 className="text-lg font-black text-slate-900">4. Patient Rights & Data Erasure (DPDP Act)</h2>
          </div>
          <p>
            Patients and their legal guardians have the right to request the delisting, archiving, or complete redaction of their personal campaign once treatment concludes or whenever desired.
          </p>
          <p className="text-xs sm:text-sm text-slate-600">
            To request data correction or campaign archival, contact our Data Protection Officer at <a href="mailto:privacy@carefund.org" className="text-[#00a296] font-bold underline">privacy@carefund.org</a>. Requests are processed within 72 business hours.
          </p>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
