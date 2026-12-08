import React, { useState } from 'react';
import { PublicNavbar } from '../../components/PublicNavbar';
import { PublicFooter } from '../../components/PublicFooter';
import { 
  Phone, Mail, MapPin, Clock, Hospital, 
  Send, CheckCircle2, ShieldAlert, Sparkles, MessageSquare
} from 'lucide-react';

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'Patient Emergency',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate instantaneous helpdesk ticket generation
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-teal-900 via-[#0d6e64] to-[#00a296] text-white py-16 px-4 sm:px-8 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-teal-100 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>24/7 Rapid Emergency Response Desk</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            We Are Here When Every Minute Counts
          </h1>
          <p className="text-sm sm:text-base text-teal-50/90 max-w-2xl mx-auto leading-relaxed">
            Whether you need urgent ICU campaign verification, donor 80G tax receipt assistance, or want to onboard a hospital partner, our team is available 24 hours a day.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="py-14 px-4 sm:px-8 max-w-6xl mx-auto flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Contact Cards */}
          <div className="lg:col-span-1 space-y-4">
            {/* ICU Card */}
            <div className="bg-rose-50 border-2 border-[#ff5a5f]/40 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider mb-2">
                <ShieldAlert className="w-4 h-4 text-[#ff5a5f]" />
                <span>ICU / Trauma Emergency SLA &lt; 15m</span>
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-1">Emergency Hotline</h3>
              <p className="text-xs text-slate-600 mb-3">For patients admitted to ICU requiring urgent fund guarantees:</p>
              <a
                href="tel:18001234567"
                className="text-lg font-black text-[#ff5a5f] hover:underline block mb-1"
              >
                1800-123-4567 (Toll-Free)
              </a>
              <p className="text-[11px] text-slate-500">Direct WhatsApp: +91 98765 43210</p>
            </div>

            {/* Donor Desk */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center gap-2 text-[#00a296] font-bold text-xs uppercase tracking-wider mb-2">
                <Mail className="w-4 h-4" />
                <span>Donor 80G Tax Desk</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Receipts & Certifications</h3>
              <p className="text-xs text-slate-500 mb-3">Questions on payment confirmation or Form 10BE:</p>
              <a
                href="mailto:donors@carefund.org"
                className="text-xs font-bold text-[#00a296] hover:underline"
              >
                donors@carefund.org
              </a>
            </div>

            {/* Hospital Desk */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-2">
                <Hospital className="w-4 h-4" />
                <span>Hospital Network Desk</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Partner Onboarding</h3>
              <p className="text-xs text-slate-500 mb-3">For hospital accounts, doctors, and TPA billing desks:</p>
              <a
                href="mailto:hospitals@carefund.org"
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                hospitals@carefund.org
              </a>
            </div>

            {/* Headquarters */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-xs text-xs text-slate-600 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span>CareFund Operational Headquarters</span>
              </div>
              <p>Level 4, Healthcare Tower, Cyber City, Sector 29, Gurugram, Haryana 122002</p>
              <div className="flex items-center gap-2 text-slate-500 pt-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Clinical desk 24 hours / 7 days</span>
              </div>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
            {submitted ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">Message Received!</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Your ticket has been assigned to our rapid care desk. A care manager will contact you at <strong>{formData.phone || formData.email}</strong> shortly.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', category: 'Patient Emergency', message: '' });
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-6 py-2.5 rounded-full transition-colors cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-8">
                  <h2 className="text-2xl font-black text-slate-900">Send an Immediate Message</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Fill out the details below. Emergency queries are escalated to medical verifiers in under 15 minutes.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Sharma"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. ramesh@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Inquiry Nature
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 text-slate-800"
                      >
                        <option value="Patient Emergency">Patient Urgent ICU / Surgery Need</option>
                        <option value="Donor Receipt">Donor 80G Tax Exemption Receipt</option>
                        <option value="Hospital Partnership">Hospital Partnership & Billing Desk</option>
                        <option value="General Query">General Question</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Describe the Situation or Case *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Please share patient name, hospital name, estimated amount, and any immediate deadlines..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 text-slate-800 leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-xs px-8 py-3 rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Submit Urgent Inquiry</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
