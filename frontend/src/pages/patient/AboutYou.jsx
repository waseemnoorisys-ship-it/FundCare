import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Users, IdCard, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { PatientLayout } from '../../components/PatientLayout';
import { api } from '../../api/client';

export function AboutYouPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('helper'); // 'patient' or 'helper'
  const [name, setName] = useState('Priya Sharma');
  const [city, setCity] = useState('Pune');
  const [idDoc, setIdDoc] = useState(null); // { id, name }
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const idInputRef = useRef();

  const handleIdUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    setError('');

    const formData = new FormData();
    formData.append('category', 'patient_id');
    formData.append('file', file);

    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setIdDoc({
        id: res.data.data.documentId,
        name: res.data.data.originalName
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload ID photo.');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleContinue = async (e) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) {
      setError('Please provide both your name and city');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.put('/patients/me/profile', {
        name: name.trim(),
        city: city.trim(),
        role,
        isGuardian: role === 'helper',
        idDocId: idDoc?.id || undefined
      });
      navigate('/patient/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PatientLayout>
      <div className="w-full max-w-[480px] bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-left animate-in fade-in duration-300">
        <h1 className="text-2xl font-bold text-slate-900 mb-1 tracking-tight">About you</h1>
        <p className="text-xs text-slate-500 mb-6 font-normal">Tell us who is setting up the campaign</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleContinue} className="space-y-5">
          {/* Role selector tiles */}
          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setRole('patient')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 transition-all cursor-pointer ${
                role === 'patient'
                  ? 'border-2 border-[#0d6e64] bg-[#f0f9f6] shadow-xs ring-2 ring-[#0d6e64]/10'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${role === 'patient' ? 'text-[#0d6e64]' : 'text-slate-500'}`}>
                <User className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-slate-800">I am the patient</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('helper')}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 transition-all cursor-pointer ${
                role === 'helper'
                  ? 'border-2 border-[#0d6e64] bg-[#f0f9f6] shadow-xs ring-2 ring-[#0d6e64]/10'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${role === 'helper' ? 'text-[#0d6e64]' : 'text-slate-500'}`}>
                <Users className="w-6 h-6 text-[#0d6e64]" />
              </div>
              <span className="text-xs font-semibold text-slate-800">I am helping the patient</span>
            </button>
          </div>

          {/* Name Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Your name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-[#0d6e64]/10 focus:border-[#0d6e64] outline-none transition-all"
              required
            />
          </div>

          {/* City Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Your city
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Pune, Mumbai, Delhi"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-[#0d6e64]/10 focus:border-[#0d6e64] outline-none transition-all"
              required
            />
          </div>

          {/* Add ID photo Tile */}
          <input
            ref={idInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={handleIdUpload}
          />
          <div
            onClick={() => idInputRef.current?.click()}
            className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer ${
              idDoc
                ? 'border-emerald-500/50 bg-[#f0fdf9]'
                : 'border-dashed border-[#0d6e64]/40 bg-[#f8faf9] hover:bg-[#f0f9f6]'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  idDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-[#e0f2ec] text-[#0d6e64]'
                }`}
              >
                {uploadingDoc ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[#0d6e64]" />
                ) : idDoc ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <IdCard className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {idDoc ? 'ID photo uploaded' : 'Add your ID photo'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {idDoc ? idDoc.name : 'Only used to keep everyone safe'}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#0d6e64]">
              {idDoc ? 'Change' : 'Upload'}
            </span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] disabled:opacity-50 text-white font-semibold text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 mt-4"
          >
            <span>{loading ? 'Saving...' : 'Continue to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </PatientLayout>
  );
}
