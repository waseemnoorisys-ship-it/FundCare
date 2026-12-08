import React, { useState } from 'react';
import { adminApi } from '../../api/adminApi';
import { X, CheckCircle2, Landmark, AlertCircle, ArrowRight } from 'lucide-react';

export function ConfirmWireModal({ payout, onClose, onRefresh }) {
  const [utrNumber, setUtrNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!payout) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!utrNumber.trim() || utrNumber.trim().length < 6) {
      setErrorMsg('Please enter a valid NEFT/RTGS bank UTR reference (min 6 characters).');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');
      await adminApi.releasePayout(payout._id, {
        bankUtrReference: utrNumber.trim().toUpperCase(),
        disbursementDate: new Date().toISOString()
      });
      onRefresh();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to confirm wire transfer.');
    } finally {
      setSubmitting(false);
    }
  };

  const amountRupees = ((payout.amount || 0) / 100).toLocaleString('en-IN');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight text-white">
                Confirm Bank Wire Transfer
              </h2>
              <p className="text-[10px] text-slate-400">NEFT / RTGS Settlement Record</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-sans">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Wire Details Summary */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Payee Hospital:</span>
              <strong className="text-slate-900">{payout.hospitalName}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Invoice Number:</span>
              <strong className="text-slate-800">{payout.hospitalInvoiceNumber}</strong>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-slate-600 font-bold">Disbursement Amount:</span>
              <span className="text-base font-black text-emerald-600">₹{amountRupees}</span>
            </div>
          </div>

          {/* UTR Input */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Bank NEFT / RTGS UTR Reference *
            </label>
            <input
              type="text"
              required
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
              placeholder="e.g. HDFC0001234N261128888888"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 uppercase placeholder:normal-case placeholder:font-sans"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Obtained from your corporate banking portal upon successful debit confirmation.
            </p>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Confirming Settlement...' : 'Confirm Bank Wire & Clear Payout'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
