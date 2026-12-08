import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ShieldCheck, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { PatientLayout } from '../../../components/PatientLayout';
import { api } from '../../../api/client';

export function Step4CheckSend() {
  const navigate = useNavigate();
  const campaignId = sessionStorage.getItem('active_campaign_id') || '';

  const [campaign, setCampaign] = useState(null);
  const [confirmed, setConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadReviewData();
  }, []);

  const loadReviewData = async () => {
    try {
      const res = await api.get('/campaigns/me');
      setCampaign(res.data.data);
    } catch (err) {
      console.warn('Could not load campaign for review', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!confirmed) {
      setError('Please confirm that all uploaded documents and medical details are true.');
      return;
    }

    if (!hasImages) {
      setError('At least 1 campaign photo is mandatory. Please go back to Step 2 and upload a patient photo.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const targetId = campaign?._id || campaignId;
      await api.post(`/campaigns/${targetId}/submit`, {
        confirmedAccurate: true
      });
      navigate('/patient/wizard/success');
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please check requirements.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PatientLayout>
        <div className="w-full max-w-lg bg-white border border-slate-200/90 rounded-3xl p-12 text-center text-slate-400">
          Loading campaign summary...
        </div>
      </PatientLayout>
    );
  }

  const targetAmountRupees = campaign?.targetAmount
    ? (campaign.targetAmount / 100).toLocaleString()
    : '0';
  const hasImages = (Array.isArray(campaign?.images) && campaign.images.length > 0) || !!campaign?.photoDocId;
  const photoCount = (campaign?.images?.length || 0) + (campaign?.photoDocId && (!campaign?.images || campaign.images.length === 0) ? 1 : 0);

  return (
    <PatientLayout>
      <div className="w-full max-w-lg bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-left">
        {/* Stepper Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#0d6e64] flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#0d6e64] text-white flex items-center justify-center text-[11px]">4</span>
              Review & Submit
            </span>
            <span className="text-slate-400">Step 4 of 4</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-teal-600 to-[#0d6e64] h-full w-full rounded-full transition-all duration-300" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-1 tracking-tight">Check and send</h1>
        <p className="text-xs text-slate-500 mb-6">Review all details before sending to the treating hospital.</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Review list */}
        <div className="divide-y divide-slate-100 border-t border-b border-slate-100 mb-6 text-xs">
          <div className="py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Patient</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {campaign?.beneficiaryName || 'Asha'}, {campaign?.beneficiaryAge || 8} years ({campaign?.relationship || 'child'})
              </p>
            </div>
            <button
              onClick={() => navigate('/patient/wizard/step-1')}
              className="text-xs text-[#0d6e64] font-semibold hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Treating Hospital</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {campaign?.hospitalName || 'City Care Hospital'}
              </p>
            </div>
            <button
              onClick={() => navigate('/patient/wizard/step-1')}
              className="text-xs text-[#0d6e64] font-semibold hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Medical Condition / Surgery</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {campaign?.diagnosis || 'Heart surgery'}
              </p>
            </div>
            <button
              onClick={() => navigate('/patient/wizard/step-1')}
              className="text-xs text-[#0d6e64] font-semibold hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Amount Needed</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                ₹{targetAmountRupees}
              </p>
            </div>
            <button
              onClick={() => navigate('/patient/wizard/step-3')}
              className="text-xs text-[#0d6e64] font-semibold hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Campaign Photos (Compulsory)</p>
              <p className={`text-xs font-semibold flex items-center gap-1.5 mt-0.5 ${hasImages ? 'text-emerald-700' : 'text-rose-600'}`}>
                {hasImages ? (
                  <span>✓ {photoCount} photo(s) uploaded</span>
                ) : (
                  <span>⚠️ Missing photo (1 required)</span>
                )}
              </p>
            </div>
            <button
              onClick={() => navigate('/patient/wizard/step-2')}
              className="text-xs text-[#0d6e64] font-semibold hover:underline cursor-pointer"
            >
              {hasImages ? 'Edit' : 'Upload Now'}
            </button>
          </div>
        </div>

        {/* Legal Truth Confirmation Checkbox */}
        <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#f8faf9] border border-slate-200/80 cursor-pointer select-none mb-6">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 w-4 h-4 text-[#0d6e64] rounded border-slate-300 focus:ring-[#0d6e64] cursor-pointer accent-[#0d6e64]"
          />
          <span className="text-xs text-slate-600 leading-relaxed font-normal">
            Everything is true. I allow the hospital and platform checkers to verify my medical records and bill details.
          </span>
        </label>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-4 px-6 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] disabled:opacity-50 text-white font-semibold text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending to hospital billing desk...</span>
            </>
          ) : (
            <>
              <span>Send to hospital for check</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </PatientLayout>
  );
}
