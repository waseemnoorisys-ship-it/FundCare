import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ArrowRight, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { PatientLayout } from '../../../components/PatientLayout';
import { api } from '../../../api/client';

export function Step3YourStory() {
  const navigate = useNavigate();
  const campaignId = sessionStorage.getItem('active_campaign_id') || '';

  const [photoInfo, setPhotoInfo] = useState(null); // { id, previewUrl }
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [story, setStory] = useState(
    'Asha needs urgent heart surgery this month. Our family is humbly asking for community help to clear the hospital treatment bill so she can smile and live healthy.'
  );
  const [amount, setAmount] = useState('6000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const photoInputRef = useRef();

  useEffect(() => {
    loadExistingDraft();
  }, []);

  const loadExistingDraft = async () => {
    if (!campaignId) return;
    try {
      const res = await api.get('/campaigns/me');
      const c = res.data.data;
      if (c) {
        if (c.story) setStory(c.story);
        if (c.targetAmount) setAmount(String(Math.round(c.targetAmount / 100)));
      }
    } catch (err) {
      console.warn('Could not load draft info', err);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setError('');

    const formData = new FormData();
    formData.append('category', 'patient_photo');
    formData.append('file', file);
    if (campaignId) formData.append('campaignId', campaignId);

    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const docData = res.data.data;
      setPhotoInfo({
        id: docData.documentId,
        name: docData.originalName
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError('Please enter a valid target amount.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (campaignId) {
        await api.patch(`/campaigns/${campaignId}`, {
          story: story.trim(),
          targetAmount: Math.round(numAmount * 100), // Convert to integer cents (BR-27)
          photoDocId: photoInfo?.id || undefined,
          wizardStep: 4
        });
      }
      navigate('/patient/wizard/step-4');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save story details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PatientLayout>
      <div className="w-full max-w-lg bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-left">
        {/* Stepper Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#0d6e64] flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#0d6e64] text-white flex items-center justify-center text-[11px]">3</span>
              Story & Target Goal
            </span>
            <span className="text-slate-400">Step 3 of 4</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-teal-600 to-[#0d6e64] h-full w-3/4 rounded-full transition-all duration-300" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-1 tracking-tight">Your story</h1>
        <p className="text-xs text-slate-500 mb-6">Explain the medical emergency clearly to donors.</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleNext} className="space-y-6">
          {/* Patient Photo Tile */}
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoUpload}
          />
          <div
            onClick={() => photoInputRef.current?.click()}
            className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer ${
              photoInfo
                ? 'border-emerald-500/50 bg-[#f0fdf9]'
                : 'border-dashed border-teal-700/40 bg-[#f0f9f6] hover:bg-[#e6f4ee]'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  photoInfo ? 'bg-emerald-100 text-emerald-700' : 'bg-teal-100 text-[#0d6e64]'
                }`}
              >
                {uploadingPhoto ? (
                  <Loader2 className="w-6 h-6 animate-spin text-[#0d6e64]" />
                ) : photoInfo ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <Camera className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {photoInfo ? 'Cover photo uploaded' : 'Add a photo of the patient'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {photoInfo ? photoInfo.name : 'A clear picture helps donors connect and care'}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#0d6e64]">
              {photoInfo ? 'Change' : 'Upload'}
            </span>
          </div>

          {/* 300-char Story Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Tell people what happened
              </label>
              <span className={`text-xs ${story.length >= 280 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                {story.length}/300
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={300}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Tell people about the illness, symptoms, and required surgery..."
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm text-slate-900 focus:border-[#0d6e64] focus:ring-2 focus:ring-[#0d6e64]/10 outline-none leading-relaxed resize-none transition-all"
              required
            />
          </div>

          {/* Amount Needed with Quick Chips */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              How much is needed for hospital care?
            </label>
            <div className="relative mb-2.5">
              <span className="absolute left-4 top-3.5 text-base font-bold text-slate-400">$</span>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="6000"
                className="w-full pl-9 pr-4 py-3 rounded-2xl border border-slate-200 text-base font-bold text-slate-900 focus:border-[#0d6e64] focus:ring-2 focus:ring-[#0d6e64]/10 outline-none transition-all"
                required
              />
            </div>

            {/* Quick Amount Chips */}
            <div className="flex flex-wrap gap-2">
              {['3000', '6000', '10000', '15000'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`text-xs px-3 py-1 rounded-xl border transition-all cursor-pointer ${
                    amount === preset
                      ? 'border-[#0d6e64] bg-[#f0f9f6] text-[#0d6e64] font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  ${Number(preset).toLocaleString()}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              The hospital billing desk will verify this estimate before going live.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] disabled:opacity-50 text-white font-semibold text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Saving...' : 'Next: Check & Submit'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </PatientLayout>
  );
}
