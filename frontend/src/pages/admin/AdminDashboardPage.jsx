import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { 
  Heart, ShieldCheck, Hospital, Stethoscope, 
  Users, AlertCircle, ArrowRight, RefreshCw, 
  CheckCircle2, Clock, Landmark, TrendingUp, Lock
} from 'lucide-react';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadStats = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await adminApi.getOverviewStats();
      setStats(res.data?.data || null);
    } catch (err) {
      console.error('Failed to fetch admin stats', err);
      setErrorMsg('Could not load administrative stats. Verify backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const escrowBalanceRupees = stats ? (stats.escrow?.currentEscrowBalance || 0) / 100 : 0;
  const totalRaisedRupees = stats ? (stats.escrow?.totalRaised || 0) / 100 : 0;
  const totalDisbursedRupees = stats ? (stats.escrow?.totalDisbursedToHospitals || 0) / 100 : 0;

  return (
    <div className="space-y-8 font-sans">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Executive Dashboard</h1>
            <span className="text-[10px] font-bold bg-teal-100 text-[#00a296] px-2 py-0.5 rounded-full">
              Live System HUD
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time telemetry across patient verification pipelines, escrow bank reserves, and staff audits.
          </p>
        </div>

        <button
          onClick={loadStats}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 2. Top 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Escrow Vault */}
        <div className="bg-gradient-to-br from-teal-900 to-[#00a296] text-white p-6 rounded-2xl shadow-md shadow-teal-900/10 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-teal-200 uppercase tracking-wider">
              Escrow Vault Reserve
            </span>
            <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-md flex items-center justify-center">
              <Landmark className="w-4 h-4 text-teal-100" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black tracking-tight">
              ₹{escrowBalanceRupees.toLocaleString('en-IN')}
            </p>
            <div className="flex items-center justify-between text-[11px] text-teal-100/90 mt-2 pt-2 border-t border-white/15">
              <span>Raised: ₹{totalRaisedRupees.toLocaleString('en-IN')}</span>
              <span>Paid: ₹{totalDisbursedRupees.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Card 2: Pending Medical Verifications */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pending Reviews
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black text-slate-900">
                {stats?.campaigns?.pendingReviews || 0}
              </p>
              <span className="text-xs font-semibold text-amber-600">Awaiting Approval</span>
            </div>
            <Link
              to="/admin/campaigns"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00a296] hover:underline mt-2"
            >
              <span>Open Verification Queue</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Card 3: Active Live Campaigns */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active Cases
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Heart className="w-4 h-4 fill-emerald-600" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black text-slate-900">
                {stats?.campaigns?.activeLive || 0}
              </p>
              <span className="text-xs font-semibold text-emerald-600">Live in Hospital</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Total Patients: {stats?.users?.totalPatients || 0} • Donors: {stats?.users?.totalDonors || 0}
            </p>
          </div>
        </div>

        {/* Card 4: Locked Accounts Alert */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Account Security
            </span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              (stats?.users?.lockedAccounts || 0) > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
            }`}>
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black text-slate-900">
                {stats?.users?.lockedAccounts || 0}
              </p>
              <span className={`text-xs font-semibold ${
                (stats?.users?.lockedAccounts || 0) > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'
              }`}>
                {(stats?.users?.lockedAccounts || 0) > 0 ? 'Locked Accounts' : 'Zero Lockouts'}
              </span>
            </div>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00a296] hover:underline mt-2"
            >
              <span>Manage User Security</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Fast Action Center */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-4">
          Quick Administrative Workflows
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/admin/campaigns"
            className="p-4 rounded-xl border border-slate-200 hover:border-[#00a296] hover:bg-teal-50/40 transition-all flex items-start gap-3 group"
          >
            <div className="w-9 h-9 rounded-lg bg-teal-100 text-[#00a296] flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 group-hover:text-[#00a296] transition-colors">
                Verify Pending Campaigns
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Inspect hospital estimates and publish cases live.
              </p>
            </div>
          </Link>

          <Link
            to="/admin/payouts"
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all flex items-start gap-3 group"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <Hospital className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                Issue Hospital Wire Transfer
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Release escrow funds directly to verified hospital accounts.
              </p>
            </div>
          </Link>

          <Link
            to="/admin/users"
            className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 transition-all flex items-start gap-3 group"
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                Unlock Accounts & Security
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Clear login locks for donors and update staff privileges.
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* 4. Recent Administrative Activity Stream */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Recent Activity & Audit Ticker
            </h2>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <Link
            to="/admin/audit-logs"
            className="text-xs font-bold text-[#00a296] hover:underline flex items-center gap-1"
          >
            <span>Full Audit Trail</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats?.recentActivity?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5">Action</th>
                  <th className="py-2.5">Admin Operator</th>
                  <th className="py-2.5">Target Entity</th>
                  <th className="py-2.5">Notes</th>
                  <th className="py-2.5 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {stats.recentActivity.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3">
                      <span className="font-extrabold text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 font-semibold text-slate-900">
                      {log.adminName}
                    </td>
                    <td className="py-3 text-slate-500 uppercase text-[10px] font-bold">
                      {log.targetEntity}
                    </td>
                    <td className="py-3 text-slate-600 max-w-xs truncate">
                      {log.reasonOrNotes || '-'}
                    </td>
                    <td className="py-3 text-right text-slate-400 text-[11px]">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-6 text-center">
            No recent administrative actions recorded.
          </p>
        )}
      </div>
    </div>
  );
}
