import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Building2,
  Share2,
  ArrowRight,
  Clock,
  CheckCircle,
  FileCheck,
  Lock,
  Download,
  Printer,
  Sparkles,
  Users,
  CreditCard,
  QrCode,
  MessageSquare,
  AlertCircle,
  Copy,
  ExternalLink,
  PhoneCall,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon
} from 'lucide-react';
import { api } from '../../api/client';

const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }
  return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
};

function CampaignImageCarousel({ campaign }) {
  const [activeIdx, setActiveIdx] = useState(0);

  // Extract images array from campaign
  const images = (Array.isArray(campaign.images) && campaign.images.length > 0)
    ? campaign.images
    : [];

  if (images.length === 0) {
    // Render Clinical Trust Fallback Card only when zero images exist
    return (
      <div className="h-80 sm:h-96 w-full relative bg-gradient-to-br from-[#064e47] via-[#0d6e64] to-[#04332e] text-white flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center mb-3 shadow-lg">
          <Building2 className="w-8 h-8 text-teal-200" />
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 text-xs font-bold mb-2">
          Verified Medical Case
        </span>
        <h3 className="text-xl sm:text-2xl font-black max-w-md leading-tight text-white">
          {campaign.beneficiaryName || 'Patient'} • {campaign.diagnosis || 'Medical Treatment'}
        </h3>
        <p className="text-xs text-teal-100/90 mt-1 max-w-sm">
          Under treatment at {campaign.hospitalName}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <div className="bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-white flex items-center gap-1.5 border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Direct Hospital Payout Only</span>
          </div>
          <div className="bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-white flex items-center gap-1.5 border border-white/10">
            <FileCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Section 80G Tax Exemption</span>
          </div>
        </div>
      </div>
    );
  }

  const currentImage = images[activeIdx] || images[0];

  return (
    <div className="relative group/carousel">
      {/* Main Image Display */}
      <div className="h-80 sm:h-96 w-full relative bg-slate-900 overflow-hidden">
        <img
          src={resolveImageUrl(currentImage.url)}
          alt={currentImage.caption || campaign.beneficiaryName}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80';
          }}
          className="w-full h-full object-cover transition-all duration-300"
        />

        {/* Badges Overlay */}
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xs px-3.5 py-1.5 rounded-full text-xs font-bold text-[#00a296] border border-teal-100 flex items-center gap-1.5 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-[#00a296]" />
          <span>Verified by {campaign.hospitalName}</span>
        </div>

        <div className="absolute top-4 right-4 bg-[#0f172a]/80 backdrop-blur-xs px-3 py-1.5 rounded-full text-[11px] font-bold text-white flex items-center gap-1.5">
          <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>80G Tax Exemption Available</span>
        </div>

        {/* Slide Counter & Caption Overlay */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold truncate max-w-xs drop-shadow-sm">
            {currentImage.caption || `Photo ${activeIdx + 1}`}
          </span>
          {images.length > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-bold">
              {activeIdx + 1} / {images.length}
            </span>
          )}
        </div>

        {/* Next / Previous Buttons */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs shadow-md opacity-90 sm:opacity-0 sm:group-hover/carousel:opacity-100"
              title="Previous Photo"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs shadow-md opacity-90 sm:opacity-0 sm:group-hover/carousel:opacity-100"
              title="Next Photo"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Navigation Strip (If more than 1 image) */}
      {images.length > 1 && (
        <div className="flex items-center gap-2 p-3 bg-slate-50 border-t border-slate-200 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`relative rounded-lg overflow-hidden w-16 h-12 shrink-0 border-2 transition-all cursor-pointer ${
                activeIdx === i ? 'border-[#00a296] ring-2 ring-teal-200' : 'border-slate-200 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={resolveImageUrl(img.url)} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
          <span className="text-[11px] font-medium text-slate-500 ml-2 hidden sm:inline">
            Click thumbnail to view all {images.length} verified photos
          </span>
        </div>
      )}
    </div>
  );
}

export function PublicCampaignPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Donation Form States
  const [amount, setAmount] = useState('1000');
  const [tipPercent, setTipPercent] = useState(5);
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [comment, setComment] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Dynamic Backend QR Code State
  const [qrData, setQrData] = useState(null);
  const [generatingQr, setGeneratingQr] = useState(false);

  // Success Modal & Receipt
  const [successReceipt, setSuccessReceipt] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    loadCampaign();
  }, [slug]);

  const loadCampaign = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/campaigns/public/${slug}`);
      const camp = res.data?.data;
      setCampaign(camp);

      if (camp?._id) {
        loadDonations(camp._id);
      }
    } catch (err) {
      console.error('Failed to load campaign', err);
      setError('Campaign not found or currently unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const loadDonations = async (campaignId) => {
    try {
      const res = await api.get(`/donations/campaign/${campaignId}`);
      setDonations(res.data?.data?.donations || []);
    } catch (err) {
      console.warn('Failed to load donations feed', err);
    }
  };

  // Generate Real Dynamic UPI QR Code via Backend
  const handleFetchQr = async () => {
    if (!campaign?._id) return;
    const parsedAmount = parseInt(amount, 10);
    if (isNaN(parsedAmount) || parsedAmount < 10) {
      alert('Please enter a valid donation amount (minimum ₹10)');
      return;
    }

    try {
      setGeneratingQr(true);
      const amountCents = parsedAmount * 100;
      const tipCents = Math.round((amountCents * tipPercent) / 100);

      const res = await api.post('/payments/generate-qr', {
        campaignId: campaign._id,
        amount: amountCents,
        tipAmount: tipCents,
        donorName: isAnonymous ? 'Anonymous' : (donorName.trim() || 'Generous Supporter'),
        donorEmail: donorEmail.trim() || 'donor@carefund.org',
        donorPhone: donorPhone.trim(),
        isAnonymous,
        comment: comment.trim()
      });

      if (res.data?.data) {
        setQrData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to generate backend QR', err);
      alert('Could not generate QR code. You can proceed with Direct Escrow Checkout.');
    } finally {
      setGeneratingQr(false);
    }
  };

  // Complete Payment & Settle Escrow
  const handleDonate = async (e) => {
    if (e) e.preventDefault();
    if (!campaign?._id) return;

    try {
      setSubmitting(true);
      const parsedAmount = parseInt(amount, 10);
      if (isNaN(parsedAmount) || parsedAmount < 10) {
        alert('Please enter a valid donation amount (minimum ₹10)');
        return;
      }

      // Convert to integer cents / paise per BR-27
      const amountCents = parsedAmount * 100;
      const tipCents = Math.round((amountCents * tipPercent) / 100);

      let donationData = null;

      if (paymentMethod === 'card') {
        const res = await api.post('/payments/pay-with-card', {
          campaignId: campaign._id,
          amount: amountCents,
          tipAmount: tipCents,
          donorName: isAnonymous ? 'Anonymous' : (donorName.trim() || 'Generous Supporter'),
          donorEmail: donorEmail.trim() || 'donor@carefund.org',
          donorPhone: donorPhone.trim(),
          isAnonymous,
          comment: comment.trim(),
          cardNumber: cardNumber.replace(/\s+/g, '') || '4242424242424242',
          expMonth: (cardExpiry.split('/')[0] || '12').trim(),
          expYear: (cardExpiry.split('/')[1] ? `20${cardExpiry.split('/')[1].trim()}` : '2028'),
          cvc: cardCvc.trim() || '123',
          paymentMethodId: 'pm_card_visa'
        });
        donationData = res.data?.data?.donation;
      } else {
        const payload = {
          campaignId: campaign._id,
          donorName: isAnonymous ? 'Anonymous' : (donorName.trim() || 'Generous Supporter'),
          donorEmail: donorEmail.trim() || 'donor@carefund.org',
          donorPhone: donorPhone.trim(),
          isAnonymous,
          amount: amountCents,
          tipAmount: tipCents,
          paymentMethod,
          comment: comment.trim()
        };
        const res = await api.post('/donations/checkout', payload);
        donationData = res.data?.data?.donation;
      }

      // Update local state
      setSuccessReceipt(donationData);
      setQrData(null);
      setCampaign((prev) => ({
        ...prev,
        raisedAmount: (prev.raisedAmount || 0) + amountCents,
        donorCount: (prev.donorCount || 0) + 1
      }));

      // Reload donations feed
      loadDonations(campaign._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Donation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const shareUrl = window.location.href;
  const whatsappShareText = encodeURIComponent(
    `🚨 Urgent Medical Appeal: Please help ${campaign?.beneficiaryName || 'this patient'} undergoing treatment for ${campaign?.diagnosis || 'illness'} at ${campaign?.hospitalName || 'hospital'}. Every rupee counts! Donate here: ${shareUrl}`
  );

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-3 shadow-md max-w-sm w-full">
          <Heart className="w-8 h-8 text-[#00a296] animate-ping mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Loading verified medical campaign...</p>
        </div>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-center">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 space-y-4 max-w-md w-full shadow-lg">
          <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">Campaign Not Available</h2>
          <p className="text-xs text-slate-500">{error || 'This medical fundraiser could not be found.'}</p>
          <button
            onClick={() => navigate('/')}
            className="py-2.5 px-6 rounded-full bg-[#00a296] text-white text-xs font-bold cursor-pointer"
          >
            Browse Other Fundraisers
          </button>
        </div>
      </div>
    );
  }

  const target = campaign.targetAmount ? campaign.targetAmount / 100 : 500000;
  const raised = campaign.raisedAmount ? campaign.raisedAmount / 100 : 0;
  const percent = Math.min(Math.round((raised / target) * 100), 100);

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] font-sans pb-16 flex flex-col">
      {/* 1. Header Navigation */}
      <header className="sticky top-0 left-0 right-0 h-18 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-8 flex items-center justify-between z-40 shadow-xs">
        <div onClick={() => navigate('/')} className="flex items-center gap-2.5 cursor-pointer select-none group">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#00a296] to-[#00b2b2] flex items-center justify-center text-white shadow-md shadow-teal-500/20">
            <Heart className="w-4 h-4 fill-white" />
          </div>
          <span className="text-xl font-black text-[#0f172a] tracking-tight">
            Care<span className="text-[#00a296]">Fund</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Direct-To-Hospital Escrow</span>
          </div>

          <button
            onClick={() => navigate('/patient/login')}
            className="px-4 py-2 rounded-full bg-[#ff5a5f] hover:bg-[#e0484d] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            Start A Fundraiser
          </button>
        </div>
      </header>

      {/* 2. Main Campaign Container */}
      <main className="pt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 text-left flex-1">
        {/* Left Column: Patient Details, Hospital Trust & Updates */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Photo Banner / Carousel */}
          <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative">
            <CampaignImageCarousel campaign={campaign} />

            <div className="p-6 sm:p-8 space-y-4">
              <h1 className="text-2xl sm:text-3xl font-black text-[#0f172a] leading-tight">
                Help {campaign.beneficiaryName || 'Patient'} Undergo Urgent Treatment for {campaign.diagnosis || 'Critical Illness'}
              </h1>

              {/* Hospital & Clinical Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Treating Hospital</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">{campaign.hospitalName}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Diagnosis</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">{campaign.diagnosis}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Age / Relation</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5 capitalize">
                    {campaign.beneficiaryAge || 0} yrs · {campaign.relationship || 'Self'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Hospital Escrow Verification Guarantee Box */}
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 text-xs text-emerald-950 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-emerald-900">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>CareFund Hospital Escrow Guarantee</span>
            </div>
            <p className="leading-relaxed pl-7 text-emerald-900 font-normal">
              100% of donations are safely held in the platform escrow account. <strong>Zero funds are sent to personal accounts.</strong> Disbursements are transferred directly to {campaign.hospitalName}'s account strictly upon verified clinical bills.
            </p>
          </div>

          {/* Patient Story */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs">
            <h3 className="text-lg font-black text-[#0f172a]">About the Patient & Medical Story</h3>
            <div className="text-sm text-slate-600 leading-relaxed font-normal whitespace-pre-line space-y-3">
              <p>
                {campaign.story ||
                  `${campaign.beneficiaryName} is currently admitted at ${campaign.hospitalName} undergoing treatment for ${campaign.diagnosis}. The treating clinical team has recommended urgent surgery and medical interventions.`}
              </p>
              <p>
                The family has exhausted all personal savings and medical insurance limits. Every single contribution brings {campaign.beneficiaryName} one step closer to complete recovery and back home with their loved ones.
              </p>
            </div>
          </div>

          {/* Clinical Updates Feed */}
          {campaign.updates && campaign.updates.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs">
              <h3 className="text-lg font-black text-[#0f172a]">Treatment Updates ({campaign.updates.length})</h3>
              <div className="space-y-3">
                {campaign.updates.map((upd, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                    <div className="flex justify-between items-baseline font-bold text-xs text-slate-900">
                      <span>{upd.title}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {new Date(upd.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{upd.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Recent Donors Feed */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-lg font-black text-[#0f172a]">Supporters & Prayers ({donations.length})</h3>
              <span className="text-xs font-bold text-[#00a296] bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
                100% Direct Escrow
              </span>
            </div>

            {donations.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Be the first generous donor to support {campaign.beneficiaryName}!</p>
            ) : (
              <div className="space-y-3">
                {donations.map((d) => (
                  <div key={d._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-teal-100 text-[#00a296] flex items-center justify-center font-bold text-xs">
                        {d.donorName ? d.donorName[0] : 'S'}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{d.donorName}</p>
                        {d.comment && <p className="text-[11px] text-slate-500 italic mt-0.5">"{d.comment}"</p>}
                        <p className="text-[10px] text-slate-400 mt-0.5">{new Date(d.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#00a296] shrink-0">
                      ₹{(d.amount / 100).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sticky Donation Checkout Box */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
            {/* Progress Meter */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-black text-[#0f172a]">₹{raised.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-slate-400 font-medium ml-1.5">raised of ₹{target.toLocaleString('en-IN')}</span>
                </div>
                <span className="text-xs font-bold text-[#00a296] bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                  {percent}% Funded
                </span>
              </div>

              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#00a296] to-[#00b2b2] h-full rounded-full transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="flex justify-between text-xs text-slate-500">
                <span>{campaign.donorCount || 0} Generous Donors</span>
                <span className="text-[#00a296] font-semibold">80G Tax Exemption</span>
              </div>
            </div>

            {/* Viral WhatsApp Share Button */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <a
                href={`https://api.whatsapp.com/send?text=${whatsappShareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <span>Share WhatsApp</span>
              </a>
              <button
                onClick={handleCopyLink}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>

            {/* Donation Form */}
            <form onSubmit={handleDonate} className="space-y-4 pt-2 border-t border-slate-100">
              {/* Preset Amount Chips */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Donation Amount (₹):
                </label>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {['500', '1000', '2500', '5000'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmount(preset);
                        setQrData(null);
                      }}
                      className={`py-2 px-1 text-xs rounded-xl font-bold border transition-all cursor-pointer ${
                        amount === preset
                          ? 'bg-[#00a296] text-white border-[#00a296] shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      ₹{parseInt(preset).toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">₹</span>
                  <input
                    type="number"
                    min="10"
                    placeholder="Enter custom amount"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setQrData(null);
                    }}
                    required
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                  />
                </div>
              </div>

              {/* Payment Option Tabs */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('upi');
                    handleFetchQr();
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'upi'
                      ? 'bg-teal-50 border-[#00a296] text-[#00a296]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>Scan UPI QR Code</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('card');
                    setQrData(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-teal-50 border-[#00a296] text-[#00a296]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Card / Stripe</span>
                </button>
              </div>

              {/* Stripe Card Input Box */}
              {paymentMethod === 'card' && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                    <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-[#00a296]" />
                      <span>Credit or Debit Card (Stripe)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCardNumber('4242 4242 4242 4242');
                        setCardExpiry('12/28');
                        setCardCvc('123');
                      }}
                      className="text-[10px] font-bold text-[#00a296] hover:underline cursor-pointer bg-teal-50 px-2 py-0.5 rounded border border-teal-200"
                    >
                      ⚡ Fill Test Card
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Card Number
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength="19"
                        placeholder="4242 4242 4242 4242"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                        VISA / MC
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        maxLength="5"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        CVC / CVV
                      </label>
                      <input
                        type="password"
                        maxLength="4"
                        placeholder="123"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                      />
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 flex items-center gap-1 pt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Processed securely via Stripe Test Network (Direct Hospital Escrow)</span>
                  </p>
                </div>
              )}

              {/* Dynamic QR Code Render Box */}
              {paymentMethod === 'upi' && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3 animate-in fade-in">
                  <p className="text-xs font-bold text-slate-700">Scan to Pay via GPay / PhonePe / Paytm</p>
                  {generatingQr ? (
                    <div className="py-8 text-xs text-slate-500 animate-pulse">Generating dynamic UPI QR code...</div>
                  ) : qrData ? (
                    <div className="space-y-2 flex flex-col items-center">
                      <img
                        src={qrData.qrCodeImage}
                        alt="Dynamic UPI QR Code"
                        className="w-48 h-48 mx-auto rounded-lg shadow-sm border border-slate-200"
                      />
                      <p className="text-[11px] font-bold text-emerald-700">Amount: {qrData.amountFormatted}</p>
                      <a
                        href={qrData.upiIntentUrl}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00a296] hover:underline"
                      >
                        <span>Open directly in UPI App</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFetchQr}
                      className="py-2 px-4 rounded-lg bg-[#00a296] text-white text-xs font-bold hover:bg-[#00877d] transition-colors cursor-pointer"
                    >
                      Show Dynamic QR Code
                    </button>
                  )}
                </div>
              )}

              {/* Donor Contact Fields */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Aman Verma"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    disabled={isAnonymous}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Email Address (For 80G Tax Receipt)</label>
                  <input
                    type="email"
                    placeholder="donor@example.com"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="anonymousCheck"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="accent-[#00a296] w-4 h-4 cursor-pointer rounded"
                  />
                  <label htmlFor="anonymousCheck" className="text-xs text-slate-600 cursor-pointer select-none">
                    Make my donation anonymous on public leaderboard
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Prayer / Words of Encouragement (Optional)</label>
                  <input
                    type="text"
                    placeholder="Wishing you a speedy recovery!"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
                  />
                </div>
              </div>

              {/* CTA Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-full bg-[#ff5a5f] hover:bg-[#e0484d] text-white font-extrabold text-sm transition-all cursor-pointer shadow-lg shadow-rose-500/25 flex items-center justify-center gap-2"
              >
                <span>{submitting ? 'Depositing into Escrow...' : `Donate ₹${parseInt(amount || '0').toLocaleString('en-IN')} Directly`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
                <Lock className="w-3 h-3 text-slate-400" /> 256-bit SSL encrypted · Payouts strictly to {campaign.hospitalName}
              </p>
            </form>
          </div>
        </div>
      </main>

      {/* Post-Donation Celebration & 80G Tax Exemption Receipt Modal */}
      {successReceipt && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-left space-y-5 relative">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-black text-slate-900">Thank You For Your Support!</h2>
              <p className="text-xs text-slate-500">
                Your donation has been safely credited into {campaign.hospitalName}'s verified treatment escrow.
              </p>
            </div>

            {/* Official 80G Tax Exemption Receipt Card */}
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3 font-mono">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 font-sans">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-slate-900">Official 80G Tax Receipt</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-mono">
                  {successReceipt.taxReceiptNumber}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                <div>
                  <span className="text-slate-400 block">Donor Name:</span>
                  <span className="font-bold text-slate-800">{successReceipt.donorName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Transaction Ref:</span>
                  <span className="font-bold text-slate-800">{successReceipt.transactionRef}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Beneficiary:</span>
                  <span className="font-bold text-slate-800">{campaign.beneficiaryName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Hospital Merchant:</span>
                  <span className="font-bold text-slate-800">{campaign.hospitalName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Escrow Amount:</span>
                  <span className="font-bold text-[#00a296] text-sm">₹{(successReceipt.amount / 100).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Date & Time:</span>
                  <span className="font-bold text-slate-800">{new Date(successReceipt.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 px-4 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save 80G Receipt</span>
              </button>
              <button
                onClick={() => setSuccessReceipt(null)}
                className="flex-1 py-3 px-4 rounded-full bg-[#00a296] hover:bg-[#00877d] text-white text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default PublicCampaignPage;
