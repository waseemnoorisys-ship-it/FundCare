import React, { useState } from 'react';
import { adminApi } from '../../api/adminApi';
import { X, Heart, Hospital, CheckCircle2, AlertCircle } from 'lucide-react';

export function CampaignFormModal({ campaign, onClose, onRefresh }) {
  const isEdit = Boolean(campaign && campaign._id);

  const [beneficiaryName, setBeneficiaryName] = useState(campaign?.beneficiaryName || '');
  const [beneficiaryAge, setBeneficiaryAge] = useState(campaign?.beneficiaryAge || '');
  const [relationship, setRelationship] = useState(campaign?.relationship || 'child');
  const [hospitalName, setHospitalName] = useState(campaign?.hospitalName || '');
  const [diagnosis, setDiagnosis] = useState(campaign?.diagnosis || '');
  const [category, setCategory] = useState(campaign?.category || 'Emergency ICU & Trauma');
  const [targetAmountRupees, setTargetAmountRupees] = useState(
    campaign ? ((campaign.targetAmount || 0) / 100).toString() : '500000'
  );
  const [story, setStory] = useState(campaign?.story || '');
  const [status, setStatus] = useState(campaign?.status || 'awaiting_platform');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!beneficiaryName.trim() || !hospitalName.trim() || !diagnosis.trim()) {
      setErrorMsg('Please fill in all mandatory clinical and hospital fields.');
      return;
    }

    const numTarget = parseFloat(targetAmountRupees);
    if (!numTarget || numTarget <= 0) {
      setErrorMsg('Please specify a valid target amount.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');

      const payload = {
        title: `Support ${beneficiaryName.trim()}'s ${diagnosis.trim()} Treatment`,
        beneficiaryName: beneficiaryName.trim(),
        beneficiaryAge: parseInt(beneficiaryAge, 10) || 0,
        relationship,
        hospitalName: hospitalName.trim(),
        diagnosis: diagnosis.trim(),
        category,
        targetAmount: Math.round(numTarget * 100), // convert to paise
        story: story.trim() || `Patient diagnosed with ${diagnosis.trim()} undergoing treatment at ${hospitalName.trim()}.`,
        status
      };

      if (isEdit) {
        await adminApi.updateCampaign(campaign._id, payload);
      } else {
        await adminApi.createCampaign(payload);
      }

      onRefresh();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save campaign details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#00a296] flex items-center justify-center text-white">
              <Hospital className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">
                {isEdit ? 'Edit Campaign Details' : 'Create New Campaign (Admin Desk)'}
              </h2>
              <p className="text-[10px] text-slate-400">Direct Patient & Hospital Registry Control</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-sans">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Patient Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1.5">Patient / Beneficiary Name *</label>
              <input
                type="text"
                required
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                placeholder="e.g. Master Aarav Patel"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Age</label>
              <input
                type="number"
                min="0"
                max="120"
                value={beneficiaryAge}
                onChange={(e) => setBeneficiaryAge(e.target.value)}
                placeholder="e.g. 6"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Hospital & Diagnosis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Hospital Name *</label>
              <input
                type="text"
                required
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="e.g. Apollo Children Hospital"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Medical Diagnosis *</label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Congenital Heart Defect"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Category & Relationship */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Medical Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              >
                <option value="Emergency ICU & Trauma">Emergency ICU & Trauma</option>
                <option value="Cancer Care">Cancer Care</option>
                <option value="Child Health & NICU">Child Health & NICU</option>
                <option value="Heart Surgery">Heart Surgery</option>
                <option value="Organ Transplant">Organ Transplant</option>
                <option value="General">General Medical</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Relationship to Patient</label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              >
                <option value="child">Child</option>
                <option value="parent">Parent</option>
                <option value="spouse">Spouse</option>
                <option value="sibling">Sibling</option>
                <option value="self">Self</option>
                <option value="other">Other / Hospital Ward</option>
              </select>
            </div>
          </div>

          {/* Target Amount & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Target Amount (₹) *</label>
              <div className="relative">
                <span className="absolute left-3.5 top-2 text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  required
                  min="1000"
                  step="1000"
                  value={targetAmountRupees}
                  onChange={(e) => setTargetAmountRupees(e.target.value)}
                  placeholder="500000"
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Approval Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold focus:bg-white focus:outline-none"
              >
                <option value="awaiting_platform">Pending Review (awaiting_platform)</option>
                <option value="live">Live Active (live)</option>
                <option value="needs_fix">Needs Fix (needs_fix)</option>
                <option value="goal_reached">Goal Reached</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Medical Story */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">Medical Background / Story</label>
            <textarea
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Provide clinical context, required surgeries, and family financial circumstances..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none resize-none"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Saving Campaign...' : isEdit ? 'Update Campaign Details' : 'Create & Register Campaign'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
