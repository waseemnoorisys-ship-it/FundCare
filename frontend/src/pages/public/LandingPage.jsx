import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Building2,
  Search,
  ArrowRight,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  Users,
  Lock,
  Share2,
  CheckCircle,
  HelpCircle,
  FileCheck,
  Stethoscope,
  HeartHandshake,
  Clock,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { api } from '../../api/client';

const DEFAULT_CARD_IMAGE = 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80';

const getCardImageUrl = (camp) => {
  if (camp?.images && Array.isArray(camp.images) && camp.images.length > 0 && camp.images[0]?.url) {
    const u = camp.images[0].url;
    if (u.startsWith('http://') || u.startsWith('https://')) return u;
    return `http://localhost:5000${u.startsWith('/') ? '' : '/'}${u}`;
  }
  return DEFAULT_CARD_IMAGE;
};

export function PublicLandingPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const faqs = [
    {
      q: 'How does 0% platform fee work? How does CareFund sustain itself?',
      a: 'CareFund operates on a strict 0% platform fee policy, meaning 100% of every rupee you donate reaches the patient\'s hospital treatment. We do not deduct any platform margin. Platform operational costs are sustained entirely through voluntary donor tips.'
    },
    {
      q: 'How does CareFund verify that medical fundraisers are genuine?',
      a: 'Every campaign must undergo mandatory multi-tier verification before appearing live. Our clinical verification team inspects official hospital cost estimate letters, doctor credentials, and patient IP/admission numbers, followed by direct phone confirmation with the hospital\'s billing desk.'
    },
    {
      q: 'How are raised funds transferred? Do they go to personal accounts?',
      a: 'Never. To prevent misuse or embezzlement, CareFund enforces the 100% Direct Hospital Escrow Doctrine. All donor contributions are ring-fenced in a regulated nodal bank account and wired directly to the empanelled hospital\'s corporate account via NEFT/RTGS upon invoice submission.'
    },
    {
      q: 'Who can start a medical fundraiser on CareFund?',
      a: 'Any patient, parent, guardian, sibling, or verified friend can start a fundraiser in under 3 minutes. All you need is the patient\'s basic details, admitting hospital information, and treating doctor\'s estimate letter.'
    },
    {
      q: 'What diseases and medical conditions are eligible for crowdfunding?',
      a: 'CareFund supports all critical and high-cost medical treatments, including Cancer Chemotherapy/Radiation, Pediatric NICU, Open Heart Surgeries, Bone Marrow & Organ Transplants, Brain Surgeries, Rare Diseases, and Emergency ICU Trauma care.'
    },
    {
      q: 'Are donations eligible for income tax exemption under Section 80G?',
      a: 'Yes! Donations to eligible non-profit partner causes qualify for tax deduction under Section 80G of the Indian Income Tax Act. Instant 80G receipts are automatically generated and emailed to you upon donation completion.'
    }
  ];

  const categories = [
    { id: 'All', label: 'All Fundraisers', icon: '🌟' },
    { id: 'Cancer Care', label: 'Cancer Care', icon: '🎗️' },
    { id: 'Child Health & NICU', label: 'Child Health', icon: '👶' },
    { id: 'Heart Surgery', label: 'Heart Care', icon: '❤️' },
    { id: 'Emergency ICU & Trauma', label: 'Emergency', icon: '🚨' },
    { id: 'Organ Transplant', label: 'Transplants', icon: '🩺' }
  ];

  useEffect(() => {
    loadPublicData();
  }, [selectedCategory]);

  const loadPublicData = async () => {
    try {
      setLoading(true);
      const categoryParam = selectedCategory !== 'All' ? selectedCategory : '';
      const [campRes, statsRes] = await Promise.allSettled([
        api.get(`/campaigns?category=${encodeURIComponent(categoryParam)}&search=${encodeURIComponent(searchQuery)}`),
        api.get('/campaigns/stats')
      ]);

      if (campRes.status === 'fulfilled' && campRes.value.data?.data) {
        setCampaigns(campRes.value.data.data.campaigns || []);
      }
      if (statsRes.status === 'fulfilled' && statsRes.value.data?.data) {
        setStats(statsRes.value.data.data);
      }
    } catch (err) {
      console.error('Failed to load public data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadPublicData();
  };

  const handleShare = (campaign, e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/campaigns/${campaign.slug || campaign._id}`;
    if (navigator.share) {
      navigator.share({
        title: `Help ${campaign.beneficiaryName} on CareFund`,
        text: `Support ${campaign.beneficiaryName}'s medical treatment at ${campaign.hospitalName || 'hospital'}. Every donation helps!`,
        url
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      setCopiedSlug(campaign._id);
      setTimeout(() => setCopiedSlug(null), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] flex flex-col font-sans">
      {/* 1. CareFund Header Navigation */}
      <header className="sticky top-0 left-0 right-0 h-18 bg-white/95 backdrop-blur-md border-b border-slate-200/90 z-50 shadow-xs px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          {/* CareFund Brand Logo */}
          <div
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#00a296] to-[#00b2b2] flex items-center justify-center text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-[#0f172a] tracking-tight">
                  Care<span className="text-[#00a296]">Fund</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold bg-[#ff5a5f] text-white rounded-full uppercase tracking-wider">
                  0% Fee
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wide">
                Verified Medical Crowdfunding
              </span>
            </div>
          </div>

          {/* Quick Search in Navbar (Desktop) */}
          <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by patient, disease, hospital..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200/60 focus:bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 transition-all text-slate-700 placeholder:text-slate-400"
            />
          </form>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              const el = document.getElementById('browse-fundraisers');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="hidden md:inline-flex text-xs font-bold text-slate-600 hover:text-[#00a296] px-3 py-2 rounded-lg transition-colors cursor-pointer"
          >
            Browse Fundraisers
          </button>

          <button
            onClick={() => navigate('/how-it-works')}
            className="hidden md:inline-flex text-xs font-bold text-slate-600 hover:text-[#00a296] px-3 py-2 rounded-lg transition-colors cursor-pointer"
          >
            How It Works
          </button>

          <button
            onClick={() => navigate('/about')}
            className="hidden lg:inline-flex text-xs font-bold text-slate-600 hover:text-[#00a296] px-3 py-2 rounded-lg transition-colors cursor-pointer"
          >
            About Us
          </button>

          <button
            onClick={() => navigate('/contact')}
            className="hidden lg:inline-flex text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-lg transition-colors cursor-pointer items-center gap-1.5"
          >
            <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
            <span>24/7 Helpline</span>
          </button>

          {/* Sign In Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLoginDropdownOpen(!loginDropdownOpen)}
              className="text-xs font-bold text-slate-700 hover:text-slate-900 border border-slate-300 hover:border-slate-400 px-3.5 py-2 rounded-full transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>Sign In</span>
            </button>

            {loginDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 border-b border-slate-100 mb-1">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Select Account Type</p>
                </div>
                <button
                  onClick={() => {
                    setLoginDropdownOpen(false);
                    navigate('/patient/login');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-teal-50 hover:text-[#00a296] flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-md bg-teal-100 flex items-center justify-center text-[#00a296]">
                    🩺
                  </div>
                  <div>
                    <p className="font-bold">Patient / Fundraiser</p>
                    <p className="text-[10px] text-slate-400">Phone OTP Login</p>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setLoginDropdownOpen(false);
                    navigate('/donor/login');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-[#ff5a5f] flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-md bg-rose-100 flex items-center justify-center text-[#ff5a5f]">
                    💝
                  </div>
                  <div>
                    <p className="font-bold">Donor Giving Account</p>
                    <p className="text-[10px] text-slate-400">Tax Receipts & History</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Primary CTA: Start a Free Fundraiser */}
          <button
            onClick={() => navigate('/patient/login')}
            className="bg-[#ff5a5f] hover:bg-[#e0484d] text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-full shadow-md shadow-rose-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>Start A Free Fundraiser</span>
          </button>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#eaf7f6]/80 via-[#f3faf9] to-[#ffffff] pt-10 pb-16 px-4 sm:px-8 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Content */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Trust Badges Bar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-[#00a296] border border-[#00a296]/30 rounded-full text-xs font-bold shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00a296]" />
                0% Platform Fee*
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-slate-700 border border-slate-200 rounded-full text-xs font-semibold shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified Hospital Escrow
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-indigo-700 border border-indigo-200 rounded-full text-xs font-semibold shadow-2xs">
                <FileCheck className="w-3.5 h-3.5 text-indigo-600" />
                80G Tax Exemption
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-[#0f172a] tracking-tight leading-tight">
              Need Funds For <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00a296] to-[#00877d]">
                Medical Treatment?
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 font-medium max-w-xl leading-relaxed">
              India's leading verified medical crowdfunding platform. Raise money for Cancer, Heart Surgery, Organ Transplants & Pediatric NICU treatments with <strong>0% platform fee</strong>. All funds are disbursed directly to the hospital.
            </p>

            {/* Hero Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={() => navigate('/patient/login')}
                className="bg-[#ff5a5f] hover:bg-[#e0484d] text-white font-extrabold text-sm sm:text-base px-6 sm:px-8 py-3.5 rounded-full shadow-lg shadow-rose-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2.5 cursor-pointer"
              >
                <span>Start A Free Fundraiser</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById('browse-fundraisers');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base px-5 sm:px-6 py-3.5 rounded-full border border-slate-300 hover:border-slate-400 shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Heart className="w-4 h-4 text-[#ff5a5f] fill-[#ff5a5f]/20" />
                <span>Donate to Urgent Cases</span>
              </button>
            </div>

            {/* Quick 3 Checks */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200/80">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <CheckCircle className="w-4 h-4 text-[#00a296] shrink-0" />
                <span>24x7 Dedicated Assistance</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <CheckCircle className="w-4 h-4 text-[#00a296] shrink-0" />
                <span>Instant Hospital Payouts</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <CheckCircle className="w-4 h-4 text-[#00a296] shrink-0" />
                <span>Instant 80G Tax Receipt</span>
              </div>
            </div>
          </div>

          {/* Right Hero Graphic & Floating Impact Banner */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md">
              <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80"
                  alt="CareFund Medical Crowdfunding"
                  className="w-full h-auto object-cover transform hover:scale-102 transition-transform duration-300"
                />
              </div>

              {/* Floating Verified Badge */}
              <div className="absolute -bottom-4 -left-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-xl shadow-lg border border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-800">100% Verified Bills</p>
                  <p className="text-[10px] text-slate-500 font-semibold">Direct-To-Hospital Settlement</p>
                </div>
              </div>

              {/* Floating 0% Fee Badge */}
              <div className="absolute -top-3 -right-3 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl shadow-lg border border-slate-100 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                <span className="text-xs font-black text-[#ff5a5f]">0% Platform Fee</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Real Backend Statistics Strip */}
      <section className="bg-white border-y border-slate-200 py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-3">
            <p className="text-2xl sm:text-4xl font-black text-[#00a296]">
              {stats?.totalRaisedFormatted || '₹500+ Cr'}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Total Funds Raised</p>
          </div>
          <div className="p-3">
            <p className="text-2xl sm:text-4xl font-black text-[#0f172a]">
              {stats?.totalCampaigns ? `${stats.totalCampaigns.toLocaleString()}+` : '50,000+'}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Patient Fundraisers</p>
          </div>
          <div className="p-3">
            <p className="text-2xl sm:text-4xl font-black text-[#ff5a5f]">
              {stats?.totalDonors ? `${stats.totalDonors.toLocaleString()}+` : '50 Lakh+'}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Generous Donors</p>
          </div>
          <div className="p-3">
            <p className="text-2xl sm:text-4xl font-black text-[#0f172a]">
              {stats?.partnerHospitals ? `${stats.partnerHospitals}+` : '18+'}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">Partner Hospitals</p>
          </div>
        </div>
      </section>


      {/* 5. Live Campaigns Grid (Our Top Fundraisers) */}
      <section id="browse-fundraisers" className="py-14 px-4 sm:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5a5f] animate-ping"></span>
              <span className="text-xs font-bold text-[#ff5a5f] tracking-wider uppercase">Urgent Causes</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0f172a] tracking-tight mt-1">
              Our Top Fundraisers
            </h2>
          </div>

          {/* Search Box on section */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search patient, disease, hospital..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00a296] text-slate-800"
              />
            </div>
            <button
              type="submit"
              className="bg-[#00a296] hover:bg-[#00877d] text-white px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Filter
            </button>
          </form>
        </div>

        {/* Campaign Cards Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse">
                <div className="w-full h-48 bg-slate-200 rounded-xl mb-4"></div>
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2 mb-4"></div>
                <div className="h-2.5 bg-slate-200 rounded-full mb-3"></div>
                <div className="h-8 bg-slate-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700">No campaigns found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              There are currently no active fundraisers in this category matching your search.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 text-xs font-bold text-[#00a296] hover:underline cursor-pointer"
            >
              Clear filters and view all
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((camp) => {
              const target = camp.targetAmount || 1;
              const raised = camp.raisedAmount || 0;
              const percent = Math.min(Math.round((raised / target) * 100), 100);
              const targetRupees = Math.round(target / 100).toLocaleString('en-IN');
              const raisedRupees = Math.round(raised / 100).toLocaleString('en-IN');

              return (
                <div
                  key={camp._id}
                  onClick={() => navigate(`/campaigns/${camp.slug || camp._id}`)}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#00a296]/50 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer group"
                >
                  {/* Card Image */}
                  <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={getCardImageUrl(camp)}
                      alt={camp.beneficiaryName}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_CARD_IMAGE;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Tax Benefits Badge */}
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-extrabold text-[#00a296] shadow-sm flex items-center gap-1">
                      <FileCheck className="w-3 h-3 text-[#00a296]" />
                      <span>80G Tax Benefit</span>
                    </div>

                    {/* Share Button */}
                    <button
                      onClick={(e) => handleShare(camp, e)}
                      title="Share campaign"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-[#00a296] flex items-center justify-center shadow-md transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    {copiedSlug === camp._id && (
                      <span className="absolute top-12 right-3 text-[10px] font-bold bg-[#0f172a] text-white px-2 py-1 rounded shadow-md">
                        Link Copied!
                      </span>
                    )}

                    {/* Verified Hospital Pill */}
                    <div className="absolute bottom-2.5 left-3 bg-[#0f172a]/80 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-md flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-emerald-400" />
                      <span className="truncate max-w-[200px]">{camp.hospitalName || 'Verified Hospital'}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-base leading-snug line-clamp-2 group-hover:text-[#00a296] transition-colors">
                        Help {camp.beneficiaryName || 'Patient'} Overcome {camp.diagnosis || 'Critical Medical Condition'}
                      </h3>

                      <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                        {camp.story || `Urgent funds needed for medical treatment at ${camp.hospitalName || 'hospital'}. Every contribution brings us closer to saving a precious life.`}
                      </p>
                    </div>

                    <div className="mt-5">
                      {/* Financial Progress Bar */}
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#00a296] to-[#00b2b2] h-full rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>

                      {/* Amounts Display */}
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800 mt-2.5">
                        <div>
                          <span className="text-[#00a296]">₹{raisedRupees}</span>
                          <span className="text-slate-400 font-normal"> raised</span>
                        </div>
                        <div>
                          <span className="text-slate-500 font-normal">Goal: </span>
                          <span>₹{targetRupees}</span>
                        </div>
                      </div>

                      {/* Donors & Status */}
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mt-3 pt-3 border-t border-slate-100">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {camp.donorCount || 0} Donors
                        </span>
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                          {percent}% Completed
                        </span>
                      </div>

                      {/* Action Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/campaigns/${camp.slug || camp._id}`);
                        }}
                        className="w-full mt-4 bg-[#ff5a5f] hover:bg-[#e0484d] text-white text-xs font-bold py-2.5 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 fill-white" />
                        <span>Donate Now</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. "How Can Crowdfunding Help You" / Benefits Section */}
      <section className="py-16 px-4 sm:px-8 bg-slate-50/80 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold text-[#00a296] uppercase tracking-wider">The CareFund Advantage</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0f172a] tracking-tight mt-1">
              How Can Crowdfunding Help You?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Designed with strict medical standards so that families receive maximum financial relief with zero hassle.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-[#00a296] mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-base mb-2">0% Platform Fee</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                We do not take any platform cuts from medical fundraisers, ensuring the highest percentage of donations go towards saving lives.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-base mb-2">Direct Hospital Escrow</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Donated funds are safely held in escrow and released directly to the hospital's merchant account upon verified medical milestone bills.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-base mb-2">Tax Benefits Under 80G</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Every donor receives an instant Section 80G tax receipt in their inbox, enabling up to 50% tax deductions under Indian IT Act.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-[#ff5a5f] mb-4">
                <PhoneCall className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-base mb-2">24x7 Dedicated Support</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                A personal relationship manager helps you set up the campaign, prepare medical proofs, and spread the story on social networks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. How It Works (3 Steps) */}
      <section id="how-it-works" className="py-16 px-4 sm:px-8 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-extrabold text-[#00a296] uppercase tracking-wider">Fast & Simple</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0f172a] tracking-tight mt-1">
              Start Raising Funds in 3 Easy Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-12 h-12 rounded-full bg-[#00a296] text-white font-black text-lg flex items-center justify-center mb-4 shadow-md shadow-teal-500/20">
                1
              </div>
              <h3 className="font-extrabold text-slate-800 text-base mb-2">Create a Fundraiser</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Fill basic patient details, medical diagnosis, treating hospital, and funding target in under 3 minutes.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-12 h-12 rounded-full bg-[#00a296] text-white font-black text-lg flex items-center justify-center mb-4 shadow-md shadow-teal-500/20">
                2
              </div>
              <h3 className="font-extrabold text-slate-800 text-base mb-2">Share With Your Network</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Share your personalized campaign link across WhatsApp, Facebook, Instagram, and LinkedIn to receive contributions.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-12 h-12 rounded-full bg-[#00a296] text-white font-black text-lg flex items-center justify-center mb-4 shadow-md shadow-teal-500/20">
                3
              </div>
              <h3 className="font-extrabold text-slate-800 text-base mb-2">Direct Hospital Clearance</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Submit medical milestone invoices and funds are transferred directly into the hospital's account to clear bills smoothly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Frequently Asked Questions (FAQs) */}
      <section className="py-16 px-4 sm:px-8 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 text-[#00a296] border border-teal-200 text-xs font-extrabold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions? We Have Answers</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
              Everything you need to know about our 0% platform fee, direct hospital escrow doctrine, and medical verification process.
            </p>
          </div>

          {/* Accordion List */}
          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className={`rounded-2xl transition-all duration-200 overflow-hidden border ${
                    isOpen
                      ? 'bg-white border-[#00a296]/40 shadow-md shadow-teal-600/5'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                      {faq.q}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? 'bg-[#00a296] text-white rotate-180' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 font-medium">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Still Have Questions Box */}
          <div className="mt-10 p-6 rounded-2xl bg-white border border-slate-200 text-center shadow-xs">
            <h3 className="font-extrabold text-slate-900 text-sm mb-1">
              Still have questions or need help starting a fundraiser?
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Our 24x7 medical campaign assistance team is available to guide you at every step.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="tel:1800-123-4567"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#00a296]" />
                <span>Call Helpline: 1800-123-4567</span>
              </a>
              <button
                onClick={() => navigate('/patient/login')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00a296] hover:bg-[#00877d] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <span>Start Free Fundraiser</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Emergency Callout Banner */}
      <section className="bg-gradient-to-r from-[#00877d] to-[#00a296] py-12 px-4 sm:px-8 text-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Need Funds for a Medical Emergency?
            </h2>
            <p className="text-sm text-teal-100 mt-1 max-w-xl">
              Get financial support within minutes. 0% platform fee, dedicated campaign manager, and instant hospital settlements.
            </p>
          </div>

          <button
            onClick={() => navigate('/patient/login')}
            className="bg-[#ff5a5f] hover:bg-[#e0484d] text-white font-extrabold text-sm px-8 py-3.5 rounded-full shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer shrink-0"
          >
            Start A Free Fundraiser Now
          </button>
        </div>
      </section>

      {/* 9. Comprehensive CareFund Footer */}
      <footer className="bg-[#0f172a] text-slate-400 text-xs py-14 px-4 sm:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-slate-800">
          {/* Col 1: About */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full bg-[#00a296] flex items-center justify-center text-white">
                <Heart className="w-3.5 h-3.5 fill-white" />
              </div>
              <span className="text-lg font-black text-white tracking-tight">
                Care<span className="text-[#00a296]">Fund</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm mb-4">
              CareFund is a verified medical crowdfunding platform dedicated to empowering patients to afford quality healthcare. We operate on a direct hospital escrow model with zero platform fee.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Certified Section 80G Tax Exemption Eligible</span>
            </div>
          </div>

          {/* Col 2: Platform & Trust */}
          <div>
            <p className="font-extrabold text-white text-xs uppercase tracking-wider mb-3">Platform & Trust</p>
            <ul className="space-y-2">
              <li><button onClick={() => navigate('/about')} className="hover:text-white transition-colors cursor-pointer text-left">About CareFund Mission</button></li>
              <li><button onClick={() => navigate('/how-it-works')} className="hover:text-white transition-colors cursor-pointer text-left">How Direct Escrow Works</button></li>
              <li><button onClick={() => navigate('/how-it-works')} className="hover:text-white transition-colors cursor-pointer text-left">0% Platform Fee Guarantee</button></li>
              <li><button onClick={() => navigate('/patient/login')} className="hover:text-white transition-colors cursor-pointer text-left">Start a Free Fundraiser</button></li>
              <li><button onClick={() => navigate('/donor/login')} className="hover:text-white transition-colors cursor-pointer text-left">Donor 80G Tax Portal</button></li>
            </ul>
          </div>

          {/* Col 3: Legal & Governance */}
          <div>
            <p className="font-extrabold text-white text-xs uppercase tracking-wider mb-3">Legal & Governance</p>
            <ul className="space-y-2">
              <li><button onClick={() => navigate('/privacy')} className="hover:text-white transition-colors cursor-pointer text-left">Privacy & Patient Confidentiality</button></li>
              <li><button onClick={() => navigate('/terms')} className="hover:text-white transition-colors cursor-pointer text-left">Terms of Service & Escrow Rules</button></li>
              <li><button onClick={() => navigate('/terms')} className="hover:text-white transition-colors cursor-pointer text-left">Anti-Fraud & Hash Verification (BR-13)</button></li>
              <li><button onClick={() => navigate('/privacy')} className="hover:text-white transition-colors cursor-pointer text-left">Donor Anonymity Protections</button></li>
              <li><button onClick={() => navigate('/contact')} className="hover:text-white transition-colors cursor-pointer text-left">Hospital Partner Onboarding</button></li>
            </ul>
          </div>

          {/* Col 4: Safe Payments & Emergency Helpline */}
          <div>
            <p className="font-extrabold text-white text-xs uppercase tracking-wider mb-3">24/7 Patient Emergency</p>
            <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700 mb-3">
              <p className="text-[11px] text-slate-300 font-bold flex items-center gap-1.5 mb-1">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                <span>ICU Helpline (&lt;15m Response):</span>
              </p>
              <a href="tel:18001234567" className="text-white font-extrabold text-sm tracking-wide hover:text-emerald-400 transition-colors">
                1800-123-4567 (Toll-Free)
              </a>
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

        {/* Footer Bottom Strip */}
        <div className="max-w-7xl mx-auto pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} CareFund Technologies Ltd. All rights reserved. 100% Direct Hospital Escrow Guarantee.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/privacy')} className="hover:text-slate-300 transition-colors cursor-pointer">Privacy Policy</button>
            <span>•</span>
            <button onClick={() => navigate('/terms')} className="hover:text-slate-300 transition-colors cursor-pointer">Terms of Service</button>
            <span>•</span>
            <button onClick={() => navigate('/contact')} className="hover:text-slate-300 transition-colors cursor-pointer">Emergency Desk</button>
            <span>•</span>
            <button onClick={() => navigate('/about')} className="hover:text-slate-300 transition-colors cursor-pointer">About Us</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
export default PublicLandingPage;
