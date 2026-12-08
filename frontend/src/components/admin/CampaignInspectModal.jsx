import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { 
  X, CheckCircle2, AlertTriangle, ShieldCheck, 
  Hospital, User, FileText, ExternalLink, Star, 
  Clock, ArrowRight, Eye, Calendar, Sparkles
} from 'lucide-react';

const DEFAULT_CARD_IMAGE = 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80';

export function CampaignInspectModal({ campaignId, onClose, onRefresh }) {
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState(null);
  
  // Action states
  const [actionTab, setActionTab] = useState(null); // 'approve' | 'needs_fix' | 'reject' | null
  const [verificationNotes, setVerificationNotes] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (campaignId) {
      loadCampaignDetails();
    }
  }, [campaignId]);

  const loadCampaignDetails = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getCampaignById(campaignId);
      const data = res.data?.data;
      setCampaign(data);
      setSelectedCategory(data?.category || 'General');

      // Set initial primary image/doc
      if (data?.images?.length > 0) {
        setActiveMedia(data.images[0].url);
      } else if (data?.documents?.length > 0) {
        setActiveMedia(data.documents[0].fileUrl);
      }
    } catch (err) {
      setErrorMsg('Failed to load campaign documents.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      setSubmitting(true);
      setErrorMsg('');
      await adminApi.approveCampaign(campaignId, {
        verificationNotes: verificationNotes.trim() || 'Verified by clinical desk',
        category: selectedCategory
      });
      onRefresh();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to approve campaign.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectOrFix = async (actionType) => {
    if (!rejectionReason.trim()) {
      setErrorMsg('Please specify a detailed reason for the patient.');
      return;
    }
    try {
      setSubmitting(true);
      setErrorMsg('');
      await adminApi.rejectCampaign(campaignId, {
        action: actionType, // 'needs_fix' or 'hospital_rejected'
        reason: rejectionReason.trim()
      });
      onRefresh();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update campaign state.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFeature = async () => {
    try {
      const nextVal = !campaign?.isFeatured;
      await adminApi.featureCampaign(campaignId, { isFeatured: nextVal });
      setCampaign({ ...campaign, isFeatured: nextVal });
      onRefresh();
    } catch (err) {
      console.error('Feature toggle error', err);
    }
  };

  const resolveUrl = (url) => {
    if (!url) return DEFAULT_CARD_IMAGE;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
  };

  if (!campaignId) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#00a296] flex items-center justify-center text-white font-bold">
              🩺
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black tracking-tight text-white">
                  Medical Case Inspection
                </h2>
                {campaign?.status && (
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    campaign.status === 'live' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    campaign.status === 'needs_fix' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                    'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                  }`}>
                    {campaign.status}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Campaign ID: {campaignId} • Creator: {campaign?.creatorUserId?.name || 'Patient'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {campaign && (
              <button
                onClick={handleToggleFeature}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  campaign.isFeatured
                    ? 'bg-amber-400 text-slate-900'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
                title="Toggle featured placement on home page"
              >
                <Star className={`w-3.5 h-3.5 ${campaign.isFeatured ? 'fill-slate-900' : ''}`} />
                <span>{campaign.isFeatured ? 'Featured on Home' : 'Feature'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400">
            <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs font-semibold">Loading patient records & clinical scans...</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left 6 Columns: Clinical Details & History */}
            <div className="lg:col-span-6 space-y-5">
              
              {/* Patient Card */}
              <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-100/70 px-2 py-0.5 rounded-full">
                      Beneficiary Profile
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mt-1">
                      {campaign?.beneficiaryName || 'Unnamed Patient'}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Age: <strong>{campaign?.beneficiaryAge || 'N/A'} yrs</strong> • Relation: <strong>{campaign?.relationship || 'Self'}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block">Hospital Goal</span>
                    <span className="text-lg font-black text-slate-900">
                      ₹{((campaign?.targetAmount || 0) / 100).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-emerald-600 font-bold block">
                      Raised: ₹{((campaign?.raisedAmount || 0) / 100).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-200 text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Hospital className="w-4 h-4 text-[#00a296] shrink-0" />
                    <span>Hospital: <strong>{campaign?.hospitalName || 'City Care Hospital'}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Diagnosis: <strong>{campaign?.diagnosis || 'Medical Case'}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Contact: {campaign?.creatorUserId?.phone || 'No phone'} ({campaign?.creatorUserId?.email || 'No email'})</span>
                  </div>
                </div>
              </div>

              {/* Story Summary */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-2">
                  Patient Medical Narrative
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed max-h-36 overflow-y-auto">
                  {campaign?.story || 'No extended medical narrative supplied by the applicant.'}
                </p>
              </div>

              {/* Status History Trail */}
              {campaign?.statusHistory?.length > 0 && (
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>State Audit Trail</span>
                  </h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto text-[11px]">
                    {campaign.statusHistory.map((sh, idx) => (
                      <div key={idx} className="flex items-start justify-between pb-2 border-b border-slate-100 last:border-none">
                        <div>
                          <span className="font-bold text-slate-800">{sh.from} ➔ {sh.to}</span>
                          <p className="text-slate-500 text-[10px]">{sh.reason || 'Status update'}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                          {new Date(sh.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right 6 Columns: Clinical Document & Media Inspector */}
            <div className="lg:col-span-6 space-y-4 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                  Uploaded Hospital Papers ({campaign?.images?.length || 0} Photos, {campaign?.documents?.length || 0} Docs)
                </span>
                {activeMedia && (
                  <a
                    href={resolveUrl(activeMedia)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00a296] hover:underline"
                  >
                    <span>Full Screen</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Main Document / Image Preview Pane */}
              <div className="bg-slate-900 rounded-2xl overflow-hidden aspect-[4/3] flex items-center justify-center relative border border-slate-800 shadow-inner">
                {activeMedia ? (
                  activeMedia.endsWith('.pdf') ? (
                    <div className="text-center p-6 text-white space-y-3">
                      <FileText className="w-12 h-12 text-teal-400 mx-auto" />
                      <p className="text-xs font-bold">PDF Document Uploaded</p>
                      <a
                        href={resolveUrl(activeMedia)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#00a296] hover:bg-[#008a80] text-white text-xs font-bold rounded-lg shadow-sm"
                      >
                        <span>Open Hospital PDF</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ) : (
                    <img
                      src={resolveUrl(activeMedia)}
                      alt="Clinical document preview"
                      className="w-full h-full object-contain"
                    />
                  )
                ) : (
                  <div className="text-slate-500 text-xs text-center p-4">
                    No images or medical documents uploaded.
                  </div>
                )}
              </div>

              {/* Thumbnails Row */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {campaign?.images?.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveMedia(img.url)}
                    className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      activeMedia === img.url ? 'border-[#00a296] scale-105 shadow-md' : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={resolveUrl(img.url)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}

                {campaign?.documents?.map((doc, idx) => (
                  <button
                    key={'doc-' + idx}
                    type="button"
                    onClick={() => setActiveMedia(doc.fileUrl || doc)}
                    className={`w-14 h-14 rounded-xl shrink-0 border-2 bg-slate-100 flex flex-col items-center justify-center p-1 transition-all cursor-pointer ${
                      activeMedia === (doc.fileUrl || doc) ? 'border-[#00a296] scale-105 shadow-md' : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <FileText className="w-5 h-5 text-teal-600" />
                    <span className="text-[8px] font-bold text-slate-500 uppercase mt-0.5">Doc</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Panel Bar */}
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          {errorMsg && (
            <div className="mb-3 p-2.5 rounded-lg bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {actionTab === 'approve' ? (
            <div className="space-y-3 bg-teal-50/70 p-4 rounded-2xl border border-teal-200 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-teal-900 uppercase">
                  Approve Campaign & Publish Live
                </span>
                <button
                  type="button"
                  onClick={() => setActionTab(null)}
                  className="text-xs text-slate-400 hover:text-slate-700 font-bold"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Assign Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                  >
                    <option value="Cancer Care">Cancer Care</option>
                    <option value="Child Health & NICU">Child Health & NICU</option>
                    <option value="Heart Surgery">Heart Surgery</option>
                    <option value="Organ Transplant">Organ Transplant</option>
                    <option value="Emergency ICU & Trauma">Emergency ICU & Trauma</option>
                    <option value="General">General Medical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Verification Notes for Audit Trail
                  </label>
                  <input
                    type="text"
                    value={verificationNotes}
                    onChange={(e) => setVerificationNotes(e.target.value)}
                    placeholder="e.g. Verified with hospital desk bed #204"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleApprove}
                disabled={submitting}
                className="w-full bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-xs py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Publishing Live...' : 'Confirm Verification & Publish Live'}
              </button>
            </div>
          ) : actionTab === 'needs_fix' || actionTab === 'reject' ? (
            <div className="space-y-3 bg-amber-50/70 p-4 rounded-2xl border border-amber-200 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-900 uppercase">
                  {actionTab === 'needs_fix' ? 'Request Fixes from Patient' : 'Reject Campaign'}
                </span>
                <button
                  type="button"
                  onClick={() => setActionTab(null)}
                  className="text-xs text-slate-400 hover:text-slate-700 font-bold"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Reason for {actionTab === 'needs_fix' ? 'Revision' : 'Rejection'} *
                </label>
                <textarea
                  rows={2}
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Doctor's registration number missing on letterhead. Please upload a clear photo of the estimate sheet."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <button
                type="button"
                onClick={() => handleRejectOrFix(actionTab === 'needs_fix' ? 'needs_fix' : 'hospital_rejected')}
                disabled={submitting}
                className={`w-full font-extrabold text-xs py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer text-white disabled:opacity-50 ${
                  actionTab === 'needs_fix' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {submitting ? 'Saving...' : actionTab === 'needs_fix' ? 'Send Fix Request to Patient' : 'Confirm Permanent Rejection'}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActionTab('reject')}
                className="px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
              >
                Reject Case
              </button>
              <button
                type="button"
                onClick={() => setActionTab('needs_fix')}
                className="px-4 py-2 text-xs font-bold text-amber-700 bg-amber-100/70 hover:bg-amber-200 rounded-xl transition-colors cursor-pointer"
              >
                Request Fixes
              </button>
              <button
                type="button"
                onClick={() => setActionTab('approve')}
                className="px-6 py-2.5 text-xs font-extrabold text-white bg-[#00a296] hover:bg-[#008a80] rounded-xl shadow-md shadow-teal-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify & Publish Live</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
