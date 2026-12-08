import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import {
  Users,
  Shield,
  Search,
  Lock,
  Unlock,
  UserCheck,
  UserX,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Key,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  X
} from 'lucide-react';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // all, locked, staff, blocked
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [notification, setNotification] = useState(null);

  // Status edit modal state
  const [editingUser, setEditingUser] = useState(null);
  const [editStatus, setEditStatus] = useState('active');
  const [editRole, setEditRole] = useState('donor');
  const [editReason, setEditReason] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, limit: 12 };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (activeTab === 'locked') {
        params.isLocked = 'true';
      } else if (activeTab === 'blocked') {
        params.status = 'blocked';
      } else if (activeTab === 'staff') {
        params.role = 'super_admin';
      }

      const res = await adminApi.getUsers(params);
      const data = res.data?.data || {};
      setUsers(data.users || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      console.error('Failed to load users:', err);
      showNotice('Failed to load users list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, [activeTab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const showNotice = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // 1-Click Unlock Account
  const handleUnlock = async (userId, userEmail) => {
    try {
      setActionLoadingId(userId);
      await adminApi.unlockUser(userId);
      showNotice(`Successfully unlocked account for ${userEmail}. Lockout timers reset.`);
      fetchUsers(pagination.page);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Failed to unlock user account.', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Open Edit Modal
  const openEditModal = (user) => {
    setEditingUser(user);
    setEditStatus(user.status || 'active');
    setEditRole(user.role || 'donor');
    setEditReason('');
  };

  // Save Status / Role updates
  const handleSaveStatus = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      setSavingStatus(true);
      await adminApi.updateUserStatus(editingUser._id, {
        status: editStatus,
        role: editRole,
        reason: editReason.trim()
      });
      showNotice(`Updated ${editingUser.name || editingUser.email} status to ${editStatus}.`);
      setEditingUser(null);
      fetchUsers(pagination.page);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Failed to update user status.', 'error');
    } finally {
      setSavingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between shadow-lg transition-all animate-in fade-in slide-in-from-top-2 ${
            notification.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span>{notification.msg}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              User Management & Security Desk
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200 uppercase tracking-wider">
              RBAC & Auth Security
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Resolve account lockouts, inspect failed authentication spikes, and manage role-based authorization.
          </p>
        </div>

        <button
          onClick={() => fetchUsers(pagination.page)}
          className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-xs cursor-pointer self-start sm:self-auto"
          title="Refresh User List"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Platform Users' },
            { id: 'locked', label: '🔒 Locked Accounts' },
            { id: 'staff', label: '🛡️ Admin Staff' },
            { id: 'blocked', label: '🚫 Blocked Accounts' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email or phone..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30"
          />
        </form>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-[#00a296]" />
            <span>Loading user security profiles...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">No users found</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? 'No users match your search query.'
                : 'No users exist under the selected filter category.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">User Identity</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-4">Account Status</th>
                  <th className="py-3 px-4">Security / Lockout</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {users.map((u) => {
                  const isLocked = u.lockUntil && new Date(u.lockUntil) > new Date();
                  const isBlocked = u.status === 'blocked';
                  const isStaff = ['super_admin', 'campaign_checker', 'finance'].includes(u.role);

                  return (
                    <tr key={u._id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Identity */}
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                              isStaff
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {(u.name?.[0] || u.email?.[0] || 'U').toUpperCase()}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900">{u.name || 'Unnamed User'}</p>
                            <span className="text-[10px] text-slate-400 font-normal">
                              Joined {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4 text-slate-600">
                        <p className="font-medium text-slate-900">{u.email}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{u.phone || 'No phone'}</p>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            u.role === 'super_admin'
                              ? 'bg-purple-100 text-purple-800 border border-purple-200'
                              : u.role === 'campaign_checker'
                              ? 'bg-blue-100 text-blue-800 border border-blue-200'
                              : u.role === 'finance'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : u.role === 'organizer'
                              ? 'bg-teal-100 text-teal-800 border border-teal-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          <Shield className="w-3 h-3" />
                          <span>{u.role?.replace('_', ' ').toUpperCase()}</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {isBlocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-200">
                            <UserX className="w-3 h-3" />
                            <span>Blocked</span>
                          </span>
                        ) : u.status === 'pending_approval' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
                            Pending Approval
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <UserCheck className="w-3 h-3" />
                            <span>Active</span>
                          </span>
                        )}
                      </td>

                      {/* Security / Lockout */}
                      <td className="py-3.5 px-4">
                        {isLocked ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
                              <Lock className="w-3 h-3" />
                              <span>LOCKED OUT</span>
                            </span>
                            <p className="text-[10px] text-rose-600 font-semibold">
                              Until {new Date(u.lockUntil).toLocaleTimeString()}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            <span>Normal (0 failed)</span>
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {isLocked && (
                            <button
                              onClick={() => handleUnlock(u._id, u.email)}
                              disabled={actionLoadingId === u._id}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[10px] rounded-lg shadow-xs transition-all cursor-pointer disabled:opacity-50"
                              title="Reset lockout timer & failed count"
                            >
                              <Key className="w-3 h-3" />
                              <span>{actionLoadingId === u._id ? 'Unlocking...' : 'Unlock'}</span>
                            </button>
                          )}

                          <button
                            onClick={() => openEditModal(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-[10px] rounded-lg transition-colors cursor-pointer"
                          >
                            <span>Manage</span>
                          </button>
                        </div>
                      </td>
                    </tr>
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
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} users total)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchUsers(pagination.page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchUsers(pagination.page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-black">Manage User Account</h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveStatus} className="p-6 space-y-4 text-xs font-sans">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="font-extrabold text-slate-900">{editingUser.name || 'Unnamed'}</p>
                <p className="text-slate-500 font-mono text-[11px]">{editingUser.email}</p>
              </div>

              {/* Status Select */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Account Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="active">Active (Access Allowed)</option>
                  <option value="blocked">Blocked (Immediate Session Revocation)</option>
                  <option value="pending_approval">Pending Approval</option>
                </select>
              </div>

              {/* Role Select */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Role Permission</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="donor">Donor (Standard)</option>
                  <option value="organizer">Organizer (Campaign Creator)</option>
                  <option value="campaign_checker">Campaign Checker (Verification Staff)</option>
                  <option value="finance">Finance (Escrow Desk Staff)</option>
                  <option value="super_admin">Super Admin (Full System Clearance)</option>
                </select>
              </div>

              {/* Reason */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Administrative Reason</label>
                <input
                  type="text"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="e.g. Account unlocked per KYC desk request"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingStatus}
                  className="w-full bg-[#00a296] hover:bg-[#008a80] text-white font-extrabold text-xs py-2.5 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {savingStatus ? 'Applying Updates...' : 'Save User Security Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
