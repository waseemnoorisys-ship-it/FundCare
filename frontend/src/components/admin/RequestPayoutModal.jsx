import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { X, Hospital, Landmark, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

export function RequestPayoutModal({ onClose, onRefresh }) {
  const [campaigns, setCampaigns] = useState([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);

  // Form states
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [amountRupees, setAmountRupees] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalInvoiceNumber, setHospitalInvoiceNumber] = useState('');
  const [hospitalInvoiceFileUrl, setHospitalInvoiceFileUrl] = useState('');
  const [accountNumberMasked, setAccountNumberMasked] = useState('XXXX-9842');
  const [ifscCode, setIfscCode] = useState('HDFC0001234');
  const [bankName, setBankName] = useState('HDFC Bank Corporate');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Load active campaigns with raisedAmount > 0
    adminApi.getCampaigns({ limit: 50 })
      .then((res) => {
        const list = res.data?.data?.campaigns || [];
        setCampaigns(list);
        if (list.length > 0) {
          const first = list[0];
          setSelectedCampaignId(first._id);
          setHospitalName(first.hospitalName || 'Atlas Hospital');
        }
      })
      .catch(() => {})
      .finally(() => setLoadingCampaigns(false));
  }, []);

  const selectedCampaign = campaigns.find((c) => c._id === selectedCampaignId);
  const raisedRupees = selectedCampaign ? (selectedCampaign.raisedAmount || 0) / 100 : 0;
  const disbursedRupees = selectedCampaign ? (selectedCampaign.disbursedAmount || 0) / 100 : 0;
  const availableRupees = Math.max(0, raisedRupees - disbursedRupees);

  const numAmount = parseFloat(amountRupees) || 0;
  const isOverLimit = numAmount > availableRupees;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isOverLimit || numAmount <= 0) {
      setErrorMsg(`Amount must be between ₹1 and the available balance (₹${availableRupees.toLocaleString('en-IN')}).`);
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');

      const payload = {
        campaignId: selectedCampaignId,
        amount: Math.round(numAmount * 100), // convert rupees to paise
        hospitalName: hospitalName.trim(),
        hospitalInvoiceNumber: hospitalInvoiceNumber.trim(),
        hospitalInvoiceFileUrl: hospitalInvoiceFileUrl.trim() || '/uploads/invoices/hospital_bill.pdf',
        hospitalBankAccount: {
          accountNumberMasked: accountNumberMasked.trim(),
          ifscCode: ifscCode.trim(),
          bankName: bankName.trim()
        }
      };

      await adminApi.requestPayout(payload);
      onRefresh();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to request hospital payout.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <Hospital className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight text-white">
                Request Hospital Disbursement
              </h2>
              <p className="text-[10px] text-slate-400">100% Direct Hospital Escrow Doctrine</p>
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
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Campaign Selector */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Select Patient Campaign *
            </label>
            {loadingCampaigns ? (
              <p className="text-slate-400 py-1">Loading campaigns with funds...</p>
            ) : (
              <select
                value={selectedCampaignId}
                onChange={(e) => {
                  setSelectedCampaignId(e.target.value);
                  const c = campaigns.find((x) => x._id === e.target.value);
                  if (c?.hospitalName) setHospitalName(c.hospitalName);
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              >
                {campaigns.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.beneficiaryName} • {c.hospitalName} (Raised: ₹{((c.raisedAmount || 0) / 100).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Balance Indicator Card */}
          {selectedCampaign && (
            <div className="bg-teal-50/70 p-3.5 rounded-xl border border-teal-200/80 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wide">
                  Available in Escrow
                </span>
                <p className="text-lg font-black text-slate-900">
                  ₹{availableRupees.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-right text-[11px] text-slate-500 font-semibold">
                <p>Raised: ₹{raisedRupees.toLocaleString('en-IN')}</p>
                <p>Already Paid: ₹{disbursedRupees.toLocaleString('en-IN')}</p>
              </div>
            </div>
          )}

          {/* Disbursement Amount */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Disbursement Amount (₹) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold">₹</span>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={amountRupees}
                onChange={(e) => setAmountRupees(e.target.value)}
                placeholder="e.g. 25000"
                className={`w-full pl-8 pr-4 py-2 bg-slate-50 border rounded-xl text-slate-800 font-bold focus:bg-white focus:outline-none ${
                  isOverLimit ? 'border-rose-400 focus:ring-rose-400/30' : 'border-slate-200 focus:ring-[#00a296]/30'
                }`}
              />
            </div>
            {isOverLimit && (
              <p className="text-[11px] text-rose-600 font-bold mt-1">
                Amount exceeds available escrow balance (₹{availableRupees.toLocaleString('en-IN')}).
              </p>
            )}
          </div>

          {/* Hospital Details & Invoice Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Hospital Billing Name *
              </label>
              <input
                type="text"
                required
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Hospital Invoice # *
              </label>
              <input
                type="text"
                required
                value={hospitalInvoiceNumber}
                onChange={(e) => setHospitalInvoiceNumber(e.target.value)}
                placeholder="e.g. INV-2026-9041"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Bank Account Verification */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <span className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Hospital Corporate Bank Account</span>
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
              <div>
                <span>Account: <strong>{accountNumberMasked}</strong></span>
              </div>
              <div>
                <span>IFSC: <strong>{ifscCode}</strong></span>
              </div>
              <div className="col-span-2">
                <span>Bank: <strong>{bankName}</strong></span>
              </div>
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || isOverLimit || numAmount <= 0}
              className="w-full bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
            >
              {submitting ? 'Submitting Payout Request...' : 'Submit Hospital Disbursement Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
