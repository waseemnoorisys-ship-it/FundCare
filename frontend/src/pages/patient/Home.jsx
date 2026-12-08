import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Clock,
  AlertCircle,
  FileText,
  CheckCircle2,
  ShieldCheck,
  Building2,
  ArrowRight,
  ArrowLeft,
  Globe,
  Sparkles,
  PhoneCall,
  Activity,
  CheckCircle,
  Share2,
  MessageSquare,
  FilePlus,
  Send
} from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';
import { api } from '../../api/client';

export function PatientHomePage() {
  const navigate = useNavigate();
  const [homeData, setHomeData] = useState(null);
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [postingUpdate, setPostingUpdate] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateMessage, setUpdateMessage] = useState('');

  // Milestone Request States (BR-03)
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [milestoneType, setMilestoneType] = useState('surgery_milestone');
  const [milestoneAmount, setMilestoneAmount] = useState('');
  const [milestoneNotes, setMilestoneNotes] = useState('');
  const [submittingMilestone, setSubmittingMilestone] = useState(false);
  const [milestoneMsg, setMilestoneMsg] = useState('');

  // Interactive Prototype Preview State Switcher (persisted in session)
  const [previewState, setPreviewState] = useState(() => {
    return sessionStorage.getItem('patient_preview_state') || null;
  });

  const handleSelectPreview = (stateId) => {
    setPreviewState(stateId);
    sessionStorage.setItem('patient_preview_state', stateId);
  };

  useEffect(() => {
    loadPatientData();
  }, []);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      const [homeRes, campRes] = await Promise.allSettled([
        api.get('/patients/me/home'),
        api.get('/campaigns/me')
      ]);

      if (homeRes.status === 'fulfilled' && homeRes.value.data?.data) {
        setHomeData(homeRes.value.data.data);
      }
      if (campRes.status === 'fulfilled' && campRes.value.data?.data) {
        setCampaign(campRes.value.data.data);
      }
    } catch (err) {
      console.error('Failed to load patient home state', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartCampaign = async () => {
    try {
      const res = await api.post('/campaigns/draft', {});
      const campaignId = res.data?.data?._id;
      if (campaignId) {
        sessionStorage.setItem('active_campaign_id', campaignId);
      }
      navigate('/patient/wizard/step-1');
    } catch (err) {
      navigate('/patient/wizard/step-1');
    }
  };

  const handlePostUpdate = async (e) => {
    e.preventDefault();
    if (!campaign?._id || !updateTitle || !updateMessage) return;

    try {
      setPostingUpdate(true);
      await api.post(`/campaigns/${campaign._id}/updates`, {
        title: updateTitle,
        message: updateMessage
      });
      setShowUpdateModal(false);
      setUpdateTitle('');
      setUpdateMessage('');
      await loadPatientData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post update');
    } finally {
      setPostingUpdate(false);
    }
  };

  const handleRequestMilestone = async (e) => {
    e.preventDefault();
    if (!campaign?._id) return;

    try {
      setSubmittingMilestone(true);
      setMilestoneMsg('');
      const requestedAmountCents = milestoneAmount ? parseInt(milestoneAmount, 10) * 100 : (campaign.raisedAmount || 0);

      await api.post(`/campaigns/${campaign._id}/milestone-request`, {
        milestoneType,
        requestedAmount: requestedAmountCents,
        notes: milestoneNotes
      });

      setMilestoneMsg('Milestone invoice request successfully dispatched to treating hospital billing desk.');
      setTimeout(() => {
        setShowMilestoneModal(false);
        setMilestoneMsg('');
        setMilestoneAmount('');
        setMilestoneNotes('');
      }, 1800);

      await loadPatientData();
    } catch (err) {
      setMilestoneMsg(err.response?.data?.message || 'Failed to submit milestone request.');
    } finally {
      setSubmittingMilestone(false);
    }
  };

  // Determine current active view state based on live backend data:
  const rawStatus = campaign?.status || homeData?.state || 'no_campaign';
  const hasSubmittedCampaign = ['awaiting_hospital', 'needs_fix', 'live', 'goal_reached'].includes(rawStatus);

  const currentState = previewState
    ? previewState
    : hasSubmittedCampaign
    ? rawStatus
    : 'no_campaign';

  const hasDraft = campaign && (campaign.status === 'draft' || !hasSubmittedCampaign);

  // Compute real financial numbers from backend (in cents / paise)
  const targetCents = campaign?.targetAmount || 0;
  const targetFormatted = targetCents > 0 ? (targetCents / 100).toLocaleString() : '0';
  const raisedCents = campaign?.raisedAmount || 0;
  const raisedFormatted = (raisedCents / 100).toLocaleString();
  const percentageFunded = targetCents > 0 ? Math.min(Math.round((raisedCents / targetCents) * 100), 100) : 0;
  const donorCount = campaign?.donorCount || 0;

  if (loading) {
    return (
      <PatientLayout>
        <div className="w-full max-w-lg bg-white border border-slate-200/80 rounded-3xl p-12 text-center text-slate-500 shadow-sm animate-pulse space-y-4 my-12">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 mx-auto flex items-center justify-center text-teal-600">
            <Heart className="w-6 h-6 animate-ping" />
          </div>
          <p className="font-semibold text-slate-700">Connecting to CareFund Healthcare Database...</p>
          <p className="text-xs text-slate-400">Loading your real patient campaign state</p>
        </div>
      </PatientLayout>
    );
  }

  return (
    <PatientLayout maxWidth="max-w-4xl">
      {/* Back to Main Website Header Bar */}
      <div className="w-full mb-4 flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs font-bold text-teal-800 hover:text-teal-950 bg-white hover:bg-teal-50/80 border border-slate-200/90 hover:border-teal-300 px-3.5 py-2 rounded-xl transition-all shadow-xs cursor-pointer group"
          title="Return to Main Website Homepage"
        >
          <ArrowLeft className="w-4 h-4 text-teal-600 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Main Website</span>
        </button>
        <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">
          CareFund Medical Crowdfunding Portal
        </span>
      </div>

      {/* Interactive State Demo Bar (For testing each live phase) */}
      <div className="w-full mb-6 flex flex-wrap items-center justify-between gap-3 bg-white/95 backdrop-blur-md border border-slate-200/90 px-4 sm:px-6 py-2.5 rounded-2xl text-xs text-slate-600 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-teal-600" /> Patient State:
          </span>
          <span className="text-slate-400 font-mono font-semibold uppercase">{currentState}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'no_campaign', label: '1. New / Draft' },
            { id: 'awaiting_hospital', label: '2. Waiting Hospital Check' },
            { id: 'needs_fix', label: '3. Needs Fixing' },
            { id: 'live', label: '4. Live Campaign' }
          ].map((item) => {
            const isActive = currentState === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectPreview(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0d6e64] text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* STATE 1: NO CAMPAIGN / IN-PROGRESS DRAFT (PURE PATIENT WORKSPACE) */}
      {/* ========================================================= */}
      {currentState === 'no_campaign' && (
        <div className="w-full space-y-6 text-left animate-in fade-in duration-300">
          {/* If an active draft exists in database */}
          {hasDraft && campaign?._id ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                      Draft In Progress
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-1">
                      {campaign.beneficiaryName ? `Campaign for ${campaign.beneficiaryName}` : 'Your Medical Campaign Draft'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Treating Hospital: <strong className="text-slate-700">{campaign.hospitalName || 'Not selected yet'}</strong> · Step {campaign.wizardStep || 1} of 4
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sessionStorage.setItem('active_campaign_id', campaign._id);
                    navigate(`/patient/wizard/step-${campaign.wizardStep || 1}`);
                  }}
                  className="py-3 px-6 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
                >
                  <span>Resume Step {campaign.wizardStep || 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Real Draft Overview Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-500">Patient Relationship</p>
                  <p className="text-sm font-bold text-slate-800 capitalize mt-0.5">
                    {campaign.relationship || 'Self'}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-500">Medical Diagnosis</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {campaign.diagnosis || 'Pending details'}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-500">Target Estimate</p>
                  <p className="text-sm font-bold text-[#0d6e64] mt-0.5">
                    {targetCents > 0 ? `₹${targetFormatted}` : 'Not set'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* If no draft exists yet in database */
            <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 text-[#0d6e64] flex items-center justify-center mx-auto shadow-2xs">
                <Heart className="w-8 h-8 fill-[#0d6e64]" />
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <h2 className="text-2xl font-bold text-slate-900">
                  Start Your Medical Crowdfunding Campaign
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                  Upload your hospital estimate and doctor's prescription. 100% of collected funds will be paid directly to the hospital's billing desk.
                </p>
              </div>

              <button
                onClick={handleStartCampaign}
                className="py-4 px-8 rounded-2xl bg-gradient-to-r from-[#0d6e64] to-[#0a574f] hover:from-[#0a574f] hover:to-[#08443e] text-white font-bold text-sm transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
              >
                <span>Start New Campaign Wizard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Patient Quick Support Card */}
          <div className="p-5 rounded-2xl bg-[#f8faf9] border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-slate-800">Hospital Direct Escrow Protected (BR-03)</p>
                <p className="text-slate-500">Your campaign funds are never diverted. Disbursements require verified hospital invoices.</p>
              </div>
            </div>
            <a
              href="tel:1800123456"
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shrink-0 flex items-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5 text-teal-700" />
              <span>Patient Helpdesk</span>
            </a>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STATE 2: AWAITING HOSPITAL VERIFICATION (REAL DATA) */}
      {/* ========================================================= */}
      {currentState === 'awaiting_hospital' && (
        <div className="w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-left space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-[#b06000] bg-amber-50 px-3 py-1 rounded-full border border-amber-200 flex items-center gap-1.5 inline-flex mb-2">
                <Clock className="w-3.5 h-3.5 animate-spin" /> In Hospital Review Queue
              </span>
              <h2 className="text-xl font-bold text-slate-900">
                {campaign?.beneficiaryName || 'Patient'} ({campaign?.beneficiaryAge || 0} years)
              </h2>
              <p className="text-xs text-slate-500">
                {campaign?.diagnosis || 'Diagnosis'} · Treating at <strong className="text-slate-800">{campaign?.hospitalName || 'Treating Hospital'}</strong>
              </p>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-semibold text-slate-400">Target Estimate</p>
              <p className="text-xl font-extrabold text-[#0d6e64]">₹{targetFormatted}</p>
            </div>
          </div>

          {/* Stepper with live status */}
          <div className="p-6 rounded-2xl bg-[#f8faf9] border border-slate-100">
            <div className="flex items-center justify-between text-center mb-6">
              <div className="flex-1 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center mb-1 shadow-xs">
                  ✓
                </div>
                <span className="text-xs font-bold text-slate-800">1. Papers Uploaded</span>
                <span className="text-[10px] text-emerald-600 font-semibold">Done</span>
              </div>
              <div className="w-12 h-0.5 bg-emerald-300 -mt-6" />

              <div className="flex-1 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-[#f2994a] text-white text-xs font-bold flex items-center justify-center mb-1 shadow-xs ring-4 ring-orange-100 animate-pulse">
                  2
                </div>
                <span className="text-xs font-bold text-slate-800">2. Hospital Check</span>
                <span className="text-[10px] text-orange-600 font-bold">Reviewing</span>
              </div>
              <div className="w-12 h-0.5 bg-slate-200 -mt-6" />

              <div className="flex-1 flex flex-col items-center opacity-60">
                <div className="w-8 h-8 rounded-full border border-slate-300 text-slate-400 text-xs font-medium flex items-center justify-center mb-1 bg-white">
                  3
                </div>
                <span className="text-xs font-medium text-slate-600">3. Platform Check</span>
                <span className="text-[10px] text-slate-400">Next</span>
              </div>
              <div className="w-12 h-0.5 bg-slate-200 -mt-6" />

              <div className="flex-1 flex flex-col items-center opacity-40">
                <div className="w-8 h-8 rounded-full border border-slate-300 text-slate-400 text-xs font-medium flex items-center justify-center mb-1 bg-white">
                  4
                </div>
                <span className="text-xs font-medium text-slate-600">4. Live Escrow</span>
                <span className="text-[10px] text-slate-400">Final</span>
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200/70 text-xs text-slate-600 leading-relaxed">
              <span className="font-bold text-slate-800">{campaign?.hospitalName || 'Treating Hospital'}</span> billing desk has received your medical estimate and is verifying admission. Average verification takes 24 hours.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate(`/campaigns/${campaign?.slug || campaign?._id}`)}
              className="flex-1 py-3.5 px-4 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-semibold text-xs transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
            >
              <span>Preview Public Campaign Page</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={loadPatientData}
              className="py-3 px-6 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Refresh Status
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STATE 3: NEEDS FIXING (REAL DATA) */}
      {/* ========================================================= */}
      {currentState === 'needs_fix' && (
        <div className="w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-left space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200 flex items-center gap-1.5 inline-flex mb-2">
                <AlertCircle className="w-3.5 h-3.5" /> Paper Correction Required
              </span>
              <h2 className="text-xl font-bold text-slate-900">
                {campaign?.beneficiaryName || 'Patient'} ({campaign?.beneficiaryAge || 0} years)
              </h2>
              <p className="text-xs text-slate-500">
                {campaign?.hospitalName || 'Hospital'} Billing Desk Feedback
              </p>
            </div>
          </div>

          {/* Actionable Rejection Alert Box */}
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs space-y-1.5 text-rose-900">
            <p className="font-bold flex items-center gap-1.5 text-rose-800">
              <FileText className="w-4 h-4" /> Doctor / Billing Desk Note:
            </p>
            <p className="text-rose-800 leading-relaxed font-medium pl-5">
              {campaign?.issueNotes || 'Please upload an official estimate paper stamped by the treating hospital.'}
            </p>
          </div>

          <button
            onClick={() => {
              if (campaign?._id) sessionStorage.setItem('active_campaign_id', campaign._id);
              navigate('/patient/wizard/step-2');
            }}
            className="w-full py-4 px-6 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-bold text-xs transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <span>Fix & Re-Upload Document (Step 2)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* STATE 4: LIVE CAMPAIGN (REAL DATA + POST UPDATES) */}
      {/* ========================================================= */}
      {currentState === 'live' && (
        <div className="w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-left space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5 inline-flex mb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Live In Escrow
              </span>
              <h2 className="text-xl font-bold text-slate-900">
                {campaign?.beneficiaryName || 'Patient'} ({campaign?.beneficiaryAge || 0} years)
              </h2>
              <p className="text-xs text-slate-500">
                {campaign?.diagnosis || 'Critical Care'} · {campaign?.hospitalName || 'Hospital'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowUpdateModal(true)}
                className="py-2.5 px-3.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#0d6e64] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 border border-teal-200"
              >
                <FilePlus className="w-4 h-4" />
                <span>Post Update</span>
              </button>
              <button
                onClick={() => setShowMilestoneModal(true)}
                className="py-2.5 px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 border border-emerald-200"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Request Bill Payout</span>
              </button>
            </div>
          </div>

          {/* Real Funding Progress Bar */}
          <div className="p-6 rounded-2xl bg-[#f8faf9] border border-slate-100 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-extrabold text-slate-900">₹{raisedFormatted}</span>
                <span className="text-xs text-slate-500 font-medium ml-2">raised of ₹{targetFormatted} goal</span>
              </div>
              <span className="text-sm font-bold text-[#0d6e64] bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                {percentageFunded}% Funded
              </span>
            </div>

            <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-600 to-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${percentageFunded}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>{donorCount} Supporters contributed</span>
              <span className="text-emerald-700 font-semibold">Hospital Escrow Direct (BR-03)</span>
            </div>
          </div>

          {/* Milestone Invoicing Payout Requests (BR-03) */}
          {campaign?.milestoneRequests && campaign.milestoneRequests.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Hospital Milestone Invoicing Requests (BR-03)
              </h4>
              <div className="space-y-2">
                {campaign.milestoneRequests.map((ms, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 capitalize">
                          {ms.milestoneType.replace('_', ' ')}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          ms.status === 'invoiced'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {ms.status}
                        </span>
                      </div>
                      {ms.notes && <p className="text-slate-500 mt-0.5 text-[11px]">{ms.notes}</p>}
                      <p className="text-[10px] text-slate-400 mt-0.5">Requested on {new Date(ms.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="text-xs font-extrabold text-[#0d6e64]">
                      ₹{(ms.requestedAmount / 100).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clinical Updates Posted by Patient */}
          {campaign?.updates && campaign.updates.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Recent Clinical & Recovery Updates
              </h4>
              <div className="space-y-2">
                {campaign.updates.map((upd, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{upd.title}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {new Date(upd.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed font-normal">{upd.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate(`/campaigns/${campaign?.slug || campaign?._id}`)}
              className="flex-1 py-3.5 px-4 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white font-bold text-xs transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
            >
              <span>View Live Public Campaign Page</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Please support ${campaign?.beneficiaryName || 'Patient'}'s verified surgery at ${campaign?.hospitalName} on CareFund: ${window.location.origin}/campaigns/${campaign?.slug || campaign?._id}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="py-3.5 px-5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-emerald-600" />
              <span>Share on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      {/* Modal: Post Patient Treatment Update */}
      {showUpdateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-xl text-left space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Post Treatment Update</h3>
              <button
                onClick={() => setShowUpdateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handlePostUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Update Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Surgery completed successfully, entering ICU recovery"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message for Supporters & Hospital Desk
                </label>
                <textarea
                  rows={4}
                  placeholder="Share clinical progress, vitals, or next steps in the treatment plan..."
                  value={updateMessage}
                  onChange={(e) => setUpdateMessage(e.target.value)}
                  required
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUpdateModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postingUpdate}
                  className="flex-1 py-2.5 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  {postingUpdate ? 'Posting...' : 'Post Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Request Hospital Milestone Bill & Escrow Payout (BR-03) */}
      {showMilestoneModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-xl text-left space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" /> Request Hospital Invoice
                </h3>
                <p className="text-[11px] text-slate-400">Funds are paid directly to {campaign?.hospitalName}</p>
              </div>
              <button
                onClick={() => setShowMilestoneModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            {milestoneMsg && (
              <p className="text-xs p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 font-medium">
                {milestoneMsg}
              </p>
            )}

            <form onSubmit={handleRequestMilestone} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Treatment Milestone Type
                </label>
                <select
                  value={milestoneType}
                  onChange={(e) => setMilestoneType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="surgery_milestone">Surgery / Operation Milestone</option>
                  <option value="admission_deposit">Admission / Pre-Op Deposit</option>
                  <option value="discharge_clearance">Final Discharge & Bill Clearance</option>
                  <option value="general_treatment">General Medication / ICU Rounds</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-700">Requested Amount (₹)</label>
                  <span className="text-[11px] text-slate-400">Available: ₹{raisedFormatted}</span>
                </div>
                <input
                  type="number"
                  placeholder={`Max ₹${raisedFormatted}`}
                  value={milestoneAmount}
                  onChange={(e) => setMilestoneAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notes for Hospital Billing Desk
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Patient shifted from OT to ICU Bed 4. Please upload final surgical invoice."
                  value={milestoneNotes}
                  onChange={(e) => setMilestoneNotes(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-[11px] text-emerald-900 leading-relaxed">
                <strong>Rule BR-03 Compliance:</strong> Payouts are never deposited into personal bank accounts. Once the hospital uploads the invoice, funds are wired straight to the hospital merchant bank account.
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowMilestoneModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingMilestone}
                  className="flex-1 py-2.5 rounded-xl bg-[#0d6e64] hover:bg-[#0a574f] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  {submittingMilestone ? 'Submitting...' : 'Dispatch to Hospital'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PatientLayout>
  );
}
