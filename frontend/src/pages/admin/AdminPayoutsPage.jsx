import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { RequestPayoutModal } from '../../components/admin/RequestPayoutModal';
import { ConfirmWireModal } from '../../components/admin/ConfirmWireModal';
import {
  Hospital,
  Landmark,
  ShieldCheck,
  Search,
  Plus,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowUpRight,
  ExternalLink,
  DollarSign
} from 'lucide-react';

export function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState([]);
  const [escrowSummary, setEscrowSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedPayoutForWire, setSelectedPayoutForWire] = useState(null);

  const fetchEscrowAndPayouts = async () => {
    try {
      setLoading(true);
      const [summaryRes, payoutsRes] = await Promise.all([
        adminApi.getEscrowSummary().catch(() => ({ data: { data: null } })),
        adminApi.getPayouts({
          status: statusFilter || undefined,
          limit: 50
        })
      ]);

      if (summaryRes?.data?.data) {
        setEscrowSummary(summaryRes.data.data);
      }
      setPayouts(payoutsRes.data?.data?.payouts || []);
    } catch (err) {
      console.error('Failed to load escrow/payouts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEscrowAndPayouts();
  }, [statusFilter]);

  // Derived filter for search
  const filteredPayouts = payouts.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.hospitalName?.toLowerCase().includes(q) ||
      p.hospitalInvoiceNumber?.toLowerCase().includes(q) ||
      p.bankUtrReference?.toLowerCase().includes(q) ||
      p.campaignId?.beneficiaryName?.toLowerCase().includes(q)
    );
  });

  // Calculate vault stats
  const totalRaisedRupees = ((escrowSummary?.totalRaisedAmount || 0) / 100);
  const totalDisbursedRupees = ((escrowSummary?.totalDisbursedAmount || 0) / 100);
  const netVaultBalanceRupees = Math.max(0, totalRaisedRupees - totalDisbursedRupees);
  const pendingRequestsCount = escrowSummary?.pendingPayoutRequestsCount || 0;
  const pendingRequestsRupees = ((escrowSummary?.pendingPayoutRequestsAmount || 0) / 100);

  return (
    <div className="space-y-6">
      {/* Page Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Hospital Escrow & Payout Desk
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wider">
              100% Direct Hospital
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Zero cash-out to personal accounts. Direct NEFT/RTGS settlement to empanelled hospital bank accounts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchEscrowAndPayouts}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-xs cursor-pointer"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setShowRequestModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#00a296] hover:bg-[#008a80] text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Request Hospital Payout</span>
          </button>
        </div>
      </div>

      {/* Escrow Pool Vault Health Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Main Vault Balance */}
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Net Platform Escrow Vault</span>
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-white flex items-baseline gap-1">
              <span>₹{netVaultBalanceRupees.toLocaleString('en-IN')}</span>
              <span className="text-xs font-normal text-slate-400">held in trust</span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 max-w-md">
              Donor contributions are ring-fenced in the corporate nodal escrow. Funds can only be released upon hospital bill verification.
            </p>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/60">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                Total Raised
              </span>
              <span className="text-base sm:text-lg font-black text-white mt-1 block">
                ₹{totalRaisedRupees.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/60">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                Total Disbursed
              </span>
              <span className="text-base sm:text-lg font-black text-emerald-400 mt-1 block">
                ₹{totalDisbursedRupees.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wide block">
                Pending Actions
              </span>
              <span className="text-base sm:text-lg font-black text-amber-400 mt-1 block">
                {pendingRequestsCount} (₹{pendingRequestsRupees.toLocaleString('en-IN')})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: '', label: 'All Payouts' },
            { id: 'requested', label: 'Pending Wire Transfer' },
            { id: 'processed', label: 'Settled & Cleared' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hospital, invoice or UTR..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
          />
        </div>
      </div>

      {/* Payouts Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-[#00a296]" />
            <span>Loading escrow disbursement records...</span>
          </div>
        ) : filteredPayouts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
              <Hospital className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">No payout records found</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? 'No disbursements match your search query.'
                : 'No payouts currently exist in this category.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Payee Hospital</th>
                  <th className="py-3 px-4">Patient Campaign</th>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Bank Details</th>
                  <th className="py-3 px-4">Disbursement Amount</th>
                  <th className="py-3 px-4">Status & Reference</th>
                  <th className="py-3 px-4 text-right">Settlement Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {filteredPayouts.map((payout) => {
                  const amountRs = ((payout.amount || 0) / 100).toLocaleString('en-IN');
                  const isProcessed = payout.status === 'processed';
                  const isRequested = payout.status === 'requested';

                  return (
                    <tr key={payout._id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Hospital Name */}
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200 text-[#00a296] flex items-center justify-center shrink-0">
                            <Hospital className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900">{payout.hospitalName}</p>
                            <span className="text-[10px] text-slate-400">
                              {payout.createdAt ? new Date(payout.createdAt).toLocaleDateString() : ''}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Associated Campaign */}
                      <td className="py-3.5 px-4 text-slate-700">
                        {payout.campaignId ? (
                          <div>
                            <p className="font-bold text-slate-800 line-clamp-1">
                              {payout.campaignId.beneficiaryName}
                            </p>
                            <span className="text-[10px] text-slate-400">
                              Raised: ₹{(((payout.campaignId.raisedAmount || 0) / 100)).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Campaign record</span>
                        )}
                      </td>

                      {/* Invoice */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-800">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span>{payout.hospitalInvoiceNumber}</span>
                        </div>
                      </td>

                      {/* Bank Details */}
                      <td className="py-3.5 px-4 text-[11px] text-slate-600">
                        <p className="font-mono font-bold text-slate-800">
                          {payout.hospitalBankAccount?.accountNumberMasked || '••••'}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          IFSC: {payout.hospitalBankAccount?.ifscCode || 'N/A'} • {payout.hospitalBankAccount?.bankName || ''}
                        </p>
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4">
                        <span className="text-sm font-black text-slate-900 font-mono">
                          ₹{amountRs}
                        </span>
                      </td>

                      {/* Status & Reference */}
                      <td className="py-3.5 px-4">
                        {isProcessed ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Settled</span>
                            </span>
                            {payout.bankUtrReference && (
                              <p className="font-mono text-[10px] font-bold text-slate-600 block">
                                UTR: {payout.bankUtrReference}
                              </p>
                            )}
                          </div>
                        ) : isRequested ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            <span>Action Required</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-600 uppercase">
                            {payout.status}
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        {isRequested ? (
                          <button
                            onClick={() => setSelectedPayoutForWire(payout)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] rounded-xl shadow-xs transition-all cursor-pointer"
                          >
                            <Landmark className="w-3.5 h-3.5" />
                            <span>Confirm Wire (UTR)</span>
                          </button>
                        ) : (
                          <span className="text-[11px] font-bold text-emerald-600 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Cleared</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {showRequestModal && (
        <RequestPayoutModal
          onClose={() => setShowRequestModal(false)}
          onRefresh={fetchEscrowAndPayouts}
        />
      )}

      {selectedPayoutForWire && (
        <ConfirmWireModal
          payout={selectedPayoutForWire}
          onClose={() => setSelectedPayoutForWire(null)}
          onRefresh={fetchEscrowAndPayouts}
        />
      )}
    </div>
  );
}
