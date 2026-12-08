import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Share2,
  Users,
  Building2,
  Check,
  Heart,
  MessageCircle,
  Copy,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';
import { api } from '../../api/client';

export function LiveCampaignPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [copied, setCopied] = useState(false);
  const [campaign, setCampaign] = useState(null);

  useEffect(() => {
    loadCampaign();
  }, []);

  const loadCampaign = async () => {
    try {
      const res = await api.get('/campaigns/me');
      if (res.data?.data) {
        setCampaign(res.data.data);
      }
    } catch (err) {
      console.warn('Could not load campaign data', err);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Please help support Asha's medical treatment at City Care Hospital on CareFund: ${window.location.origin}/campaigns/asha-kumar`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/campaigns/asha-kumar`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <PatientLayout>
      <div className="w-full max-w-[500px] bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-left">
        {/* Navigation Tabs */}
        <div className="flex bg-slate-100/90 p-1 rounded-2xl mb-6 shadow-inner">
          {['Overview', 'Helpers and money', 'News'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'Overview' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Beneficiary Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200 shadow-2xs">
                  <img
                    src="https://images.unsplash.com/photo-1544717305-2782549b5136?w=150"
                    alt="Asha"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {campaign?.beneficiaryName || 'Asha'}, {campaign?.beneficiaryAge || 8} years
                  </h2>
                  <p className="text-xs text-slate-500">
                    {campaign?.diagnosis || 'Heart surgery'} · {campaign?.hospitalName || 'City Care Hospital'}
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#e6f4ea] text-[#137333] border border-[#ceead6] flex items-center gap-1 shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
              </span>
            </div>

            {/* Financial Progress Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#f8faf9] to-[#f0f7f4] border border-teal-100/60 shadow-2xs">
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">$4,200</span>
                <span className="text-xs font-bold text-[#0d6e64]">of $6,000 goal (70%)</span>
              </div>
              <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden mb-3">
                <div className="bg-gradient-to-r from-teal-600 to-emerald-500 h-full w-[70%] rounded-full shadow-inner" />
              </div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1">👥 34 supporters</span>
                <span>📅 12 days live</span>
              </div>
            </div>

            {/* Sharing Action CTAs */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleShareWhatsApp}
                className="py-3.5 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold text-xs transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>WhatsApp Share</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="py-3.5 px-4 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-semibold text-xs transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
              </button>
            </div>

            <button
              onClick={() => navigate('/patient/goal-reached')}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-600 hover:underline cursor-pointer pt-2"
            >
              Preview Goal Reached Screen
            </button>
          </div>
        )}

        {/* TAB 2: HELPERS AND MONEY */}
        {activeTab === 'Helpers and money' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Green Hospital Settlement Box */}
            <div className="p-5 rounded-2xl bg-[#e6f4ea] border border-[#ceead6] flex items-center gap-3.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#ceead6] text-[#137333] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Paid to hospital: $3,500</p>
                <p className="text-[11px] text-[#137333] font-medium">
                  {campaign?.hospitalName || 'City Care Hospital'} · Verified Merchant Payout
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-900">Recent Contributors (34)</h3>
                <span className="text-[11px] text-slate-400">All direct to hospital</span>
              </div>
              <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                {[
                  { name: 'Meera K.', date: '22 Nov', amount: '$250', comment: 'Wishing Asha a speedy recovery! ❤️' },
                  { name: 'Anonymous Supporter', date: '21 Nov', amount: '$100', comment: 'Get well soon.' },
                  { name: 'Rohan Verma', date: '20 Nov', amount: '$500', comment: 'Praying for you and family.' },
                  { name: 'Anita Deshmukh', date: '19 Nov', amount: '$150', comment: 'Stay strong!' }
                ].map((item, idx) => (
                  <div key={idx} className="py-3 flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500 italic mt-0.5">"{item.comment}"</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{item.date}</p>
                    </div>
                    <span className="text-xs font-bold text-[#0d6e64] bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-100">
                      {item.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleShareWhatsApp}
              className="w-full py-3.5 px-4 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-semibold text-xs transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" /> Share to Reach More Donors
            </button>
          </div>
        )}

        {/* TAB 3: NEWS TIMELINE */}
        {activeTab === 'News' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Hospital News Post */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#e6f4ea] text-[#137333] border border-[#ceead6] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" /> From hospital
                </span>
                <span className="text-xs text-slate-400">22 Nov</span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed font-normal">
                Asha is admitted and prepared for heart surgery scheduled for Friday morning. All medical records verified.
              </p>
            </div>

            {/* Family News Post */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#e0f2ec] text-[#0d6e64] border border-[#c2e7da] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> From family
                </span>
                <span className="text-xs text-slate-400">18 Nov</span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed font-normal">
                Thank you everyone for contributing and praying. Because of your kindness, Asha's surgery can proceed!
              </p>
            </div>

            <button
              onClick={() => {
                const msg = prompt('Enter your update message for supporters:');
                if (msg) alert('Update posted to campaign timeline!');
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-semibold text-xs shadow-md transition-colors cursor-pointer mt-4"
            >
              Post an Update
            </button>
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
