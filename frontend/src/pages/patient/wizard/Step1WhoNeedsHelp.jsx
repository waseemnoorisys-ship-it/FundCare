import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Building2, User, Heart, Sparkles, ArrowRight } from 'lucide-react';
import { PatientLayout } from '../../../components/PatientLayout';
import { api } from '../../../api/client';

export function Step1WhoNeedsHelp() {
  const navigate = useNavigate();
  const [campaignId, setCampaignId] = useState(sessionStorage.getItem('active_campaign_id') || '');
  const [patientName, setPatientName] = useState('Asha');
  const [age, setAge] = useState('8');
  const [relation, setRelation] = useState('child');
  const [hospitalName, setHospitalName] = useState('City Care Hospital');
  const [diagnosis, setDiagnosis] = useState('Heart surgery');
  const [treatmentStatus, setTreatmentStatus] = useState('scheduled');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const hospitalsList = [
    { name: 'City Care Hospital · Pune', city: 'Pune' },
    { name: 'Apollo Hospitals · Mumbai', city: 'Mumbai' },
    { name: 'Max Super Speciality · Delhi', city: 'Delhi' },
    { name: 'Fortis Memorial Research · Gurugram', city: 'Gurugram' },
    { name: 'AIIMS Healthcare · New Delhi', city: 'Delhi' }
  ];

  useEffect(() => {
    initDraft();
  }, []);

  const initDraft = async () => {
    try {
      const res = await api.post('/campaigns/draft', {});
      const c = res.data.data;
      setCampaignId(c._id);
      sessionStorage.setItem('active_campaign_id', c._id);

      if (c.beneficiaryName) setPatientName(c.beneficiaryName);
      if (c.beneficiaryAge) setAge(String(c.beneficiaryAge));
      if (c.relationship) setRelation(c.relationship);
      if (c.hospitalName) setHospitalName(c.hospitalName);
      if (c.diagnosis) setDiagnosis(c.diagnosis);
      if (c.treatmentStatus) setTreatmentStatus(c.treatmentStatus);
    } catch (err) {
      console.warn('Could not initialize remote draft, using local state.', err);
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setError('Please enter the patient name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (campaignId) {
        await api.patch(`/campaigns/${campaignId}`, {
          beneficiaryName: patientName.trim(),
          beneficiaryAge: Number(age) || 0,
          relationship: relation,
          hospitalName: hospitalName.trim(),
          diagnosis: diagnosis.trim(),
          treatmentStatus,
          wizardStep: 2
        });
      }
      navigate('/patient/wizard/step-2');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save draft details.');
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
              <span className="w-5 h-5 rounded-full bg-[#0d6e64] text-white flex items-center justify-center text-[11px]">1</span>
              Patient & Medical Details
            </span>
            <span className="text-slate-400">Step 1 of 4</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-teal-600 to-[#0d6e64] h-full w-1/4 rounded-full transition-all duration-300" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-1 tracking-tight">Who needs help?</h1>
        <p className="text-xs text-slate-500 mb-6">Enter details of the person requiring hospital care.</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleNext} className="space-y-5">
          {/* Patient Name & Age in single row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Patient name
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Asha"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-[#0d6e64] focus:ring-2 focus:ring-[#0d6e64]/10 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Age
              </label>
              <input
                type="number"
                min={0}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Age"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-[#0d6e64] focus:ring-2 focus:ring-[#0d6e64]/10 outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Relation Chips */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Who they are to you
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'self', label: 'Me' },
                { id: 'child', label: 'Child' },
                { id: 'parent', label: 'Parent' },
                { id: 'spouse', label: 'Spouse' },
                { id: 'sibling', label: 'Sibling' },
                { id: 'other', label: 'Other' }
              ].map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => setRelation(rel.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    relation === rel.id
                      ? 'border-[#0d6e64] bg-[#f0f9f6] text-[#0d6e64] shadow-2xs ring-2 ring-[#0d6e64]/15'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {rel.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hospital Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Treating Hospital
            </label>
            <div className="relative mb-2">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="Search hospital name..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-[#0d6e64] focus:ring-2 focus:ring-[#0d6e64]/10 outline-none transition-all"
                required
              />
            </div>

            {/* Quick Suggestions */}
            <div className="flex flex-wrap gap-1.5">
              {hospitalsList.slice(0, 3).map((h) => (
                <button
                  type="button"
                  key={h.name}
                  onClick={() => setHospitalName(h.name)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                >
                  {h.name}
                </button>
              ))}
            </div>
          </div>

          {/* Treatment & Diagnosis */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Medical Condition / Treatment
            </label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g. Heart surgery, Chemotherapy, Kidney transplant"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-[#0d6e64] focus:ring-2 focus:ring-[#0d6e64]/10 outline-none transition-all"
              required
            />
          </div>

          {/* Treatment Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Treatment Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'scheduled', label: 'Not started' },
                { id: 'ongoing', label: 'Ongoing' },
                { id: 'completed', label: 'Bill due' }
              ].map((status) => (
                <button
                  key={status.id}
                  type="button"
                  onClick={() => setTreatmentStatus(status.id)}
                  className={`py-2 px-2 text-center rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    treatmentStatus === status.id
                      ? 'border-[#0d6e64] bg-[#f0f9f6] text-[#0d6e64] shadow-2xs ring-2 ring-[#0d6e64]/15'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 rounded-2xl bg-[#0d6e64] hover:bg-[#0a574f] disabled:opacity-50 text-white font-semibold text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 mt-4"
          >
            <span>{loading ? 'Saving...' : 'Next: Add Medical Papers'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </PatientLayout>
  );
}
