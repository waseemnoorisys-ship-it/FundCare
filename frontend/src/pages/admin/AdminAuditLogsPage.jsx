import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import {
  ScrollText,
  Search,
  Filter,
  RefreshCw,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  User,
  Activity,
  Terminal,
  Clock,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileCode
} from 'lucide-react';

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLogId, setExpandedLogId] = useState(null);

  const fetchAuditLogs = async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 15,
        action: actionFilter || undefined
      };

      const res = await adminApi.getAuditLogs(params);
      const data = res.data?.data || {};
      setLogs(data.logs || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs(1);
  }, [actionFilter]);

  // Derived filter for client-side search query
  const filteredLogs = logs.filter((log) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.action?.toLowerCase().includes(q) ||
      log.adminUserId?.email?.toLowerCase().includes(q) ||
      log.adminUserId?.name?.toLowerCase().includes(q) ||
      log.targetEntityId?.toLowerCase().includes(q) ||
      log.reason?.toLowerCase().includes(q)
    );
  });

  const toggleExpand = (id) => {
    setExpandedLogId(expandedLogId === id ? null : id);
  };

  const getActionBadge = (action) => {
    switch (action) {
      case 'approve_campaign':
        return {
          bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          icon: <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        };
      case 'reject_campaign':
        return {
          bg: 'bg-rose-100 text-rose-800 border-rose-200',
          icon: <XCircle className="w-3 h-3 text-rose-600" />
        };
      case 'release_payout':
        return {
          bg: 'bg-teal-100 text-teal-800 border-teal-200',
          icon: <CheckCircle2 className="w-3 h-3 text-[#00a296]" />
        };
      case 'request_payout':
        return {
          bg: 'bg-amber-100 text-amber-800 border-amber-200',
          icon: <AlertTriangle className="w-3 h-3 text-amber-600" />
        };
      case 'unlock_user':
        return {
          bg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
          icon: <ShieldCheck className="w-3 h-3 text-indigo-600" />
        };
      case 'update_user_status':
        return {
          bg: 'bg-purple-100 text-purple-800 border-purple-200',
          icon: <Activity className="w-3 h-3 text-purple-600" />
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: <Terminal className="w-3 h-3 text-slate-500" />
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Audit Trail Explorer
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-900 text-white uppercase tracking-wider">
              Immutable Non-Repudiation
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Every privileged administrative operation is cryptographically signed and logged with full state diffs and operator IP addresses.
          </p>
        </div>

        <button
          onClick={() => fetchAuditLogs(pagination.page)}
          className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-xs cursor-pointer self-start sm:self-auto"
          title="Refresh Audit Trail"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        {/* Action Select Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full sm:w-56 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none"
          >
            <option value="">All Administrative Actions</option>
            <option value="approve_campaign">Approve Campaign</option>
            <option value="reject_campaign">Reject Campaign</option>
            <option value="feature_campaign">Toggle Featured Campaign</option>
            <option value="request_payout">Request Escrow Payout</option>
            <option value="release_payout">Confirm Bank Wire (Release)</option>
            <option value="unlock_user">Unlock User Account</option>
            <option value="update_user_status">Update User Status/Role</option>
          </select>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search operator, entity ID, or notes..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
          />
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-[#00a296]" />
            <span>Streaming audit records from secure vault...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
              <ScrollText className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">No audit records match</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? 'No events match the specified search keywords.'
                : 'No actions have been logged under the selected criteria.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Entity</th>
                  <th className="py-3 px-4">Audit Notes / Reason</th>
                  <th className="py-3 px-4 text-right">State Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {filteredLogs.map((log) => {
                  const badge = getActionBadge(log.action);
                  const isExpanded = expandedLogId === log._id;
                  const hasDiff = log.previousState || log.newState;

                  return (
                    <React.Fragment key={log._id}>
                      <tr className="hover:bg-slate-50/80 transition-colors">
                        {/* Timestamp */}
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-mono text-[11px]">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {log.createdAt
                                ? new Date(log.createdAt).toLocaleString('en-IN', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit'
                                  })
                                : 'Just now'}
                            </span>
                          </div>
                        </td>

                        {/* Operator */}
                        <td className="py-3 px-4 text-slate-800">
                          {log.adminUserId ? (
                            <div>
                              <p className="font-bold text-slate-900">
                                {log.adminUserId.name || 'Admin Operator'}
                              </p>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {log.adminUserId.email}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">System Automation</span>
                          )}
                        </td>

                        {/* Action */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${badge.bg}`}
                          >
                            {badge.icon}
                            <span>{log.action?.replace(/_/g, ' ').toUpperCase()}</span>
                          </span>
                        </td>

                        {/* Target Entity */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1 text-[11px]">
                            <span className="font-extrabold text-slate-700 capitalize">
                              {log.targetEntity}:
                            </span>
                            <span className="font-mono text-slate-500 text-[10px]">
                              {log.targetEntityId?.slice(0, 10)}...
                            </span>
                          </div>
                        </td>

                        {/* Notes / Reason */}
                        <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                          <span title={log.reason || log.notes || 'No notes attached'}>
                            {log.reason || log.notes || '—'}
                          </span>
                        </td>

                        {/* State Diff Action */}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {hasDiff ? (
                            <button
                              onClick={() => toggleExpand(log._id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                                isExpanded
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              }`}
                            >
                              <FileCode className="w-3 h-3" />
                              <span>{isExpanded ? 'Hide Diff' : 'View Diff'}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-3 h-3" />
                              ) : (
                                <ChevronDown className="w-3 h-3" />
                              )}
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">No delta</span>
                          )}
                        </td>
                      </tr>

                      {/* Expanded JSON State Diff Row */}
                      {isExpanded && (
                        <tr className="bg-slate-950 text-slate-100 font-mono text-[11px]">
                          <td colSpan="6" className="p-4 space-y-3">
                            <div className="flex items-center justify-between text-slate-400 text-[10px] border-b border-slate-800 pb-2">
                              <span>Audit Record ID: {log._id}</span>
                              <span>IP Address: {log.ipAddress || '127.0.0.1 (Localhost / Proxied)'}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Previous State */}
                              <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                                <span className="text-rose-400 font-bold block mb-1.5 uppercase text-[10px] tracking-wider">
                                  Previous State (Before Action)
                                </span>
                                <pre className="text-slate-300 text-[10px] overflow-x-auto whitespace-pre-wrap">
                                  {log.previousState
                                    ? JSON.stringify(log.previousState, null, 2)
                                    : 'null (Initial Creation)'}
                                </pre>
                              </div>

                              {/* New State */}
                              <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                                <span className="text-emerald-400 font-bold block mb-1.5 uppercase text-[10px] tracking-wider">
                                  New State (After Action)
                                </span>
                                <pre className="text-slate-300 text-[10px] overflow-x-auto whitespace-pre-wrap">
                                  {log.newState
                                    ? JSON.stringify(log.newState, null, 2)
                                    : 'null'}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs">
            <span className="text-slate-500 font-medium">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} audit records total)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchAuditLogs(pagination.page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchAuditLogs(pagination.page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
