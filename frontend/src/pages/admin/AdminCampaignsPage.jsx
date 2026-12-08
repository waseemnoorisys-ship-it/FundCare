import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { CampaignInspectModal } from '../../components/admin/CampaignInspectModal';
import { CampaignFormModal } from '../../components/admin/CampaignFormModal';
import { 
  Stethoscope, Search, Filter, RefreshCw, Star, 
  Eye, CheckCircle2, AlertTriangle, Clock, Hospital, 
  ChevronLeft, ChevronRight, Sparkles, AlertCircle,
  Plus, Edit3, Trash2
} from 'lucide-react';

const DEFAULT_CARD_IMAGE = 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80';

export function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState('awaiting_platform');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Modals state
  const [inspectCampaignId, setInspectCampaignId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10,
        status: statusFilter === 'all' ? undefined : statusFilter,
        category: categoryFilter || undefined,
        search: searchQuery.trim() || undefined
      };

      const res = await adminApi.getCampaigns(params);
      const data = res.data?.data;
      setCampaigns(data?.campaigns || []);
      setTotal(data?.total || 0);
      setTotalPages(data?.totalPages || 1);
    } catch (err) {
      console.error('Failed to load campaigns queue', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, [statusFilter, categoryFilter, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadCampaigns();
  };

  const handleToggleFeature = async (campaignId, currentVal, e) => {
    e.stopPropagation();
    try {
      await adminApi.featureCampaign(campaignId, { isFeatured: !currentVal });
      setCampaigns((prev) =>
        prev.map((c) => (c._id === campaignId ? { ...c, isFeatured: !currentVal } : c))
      );
    } catch (err) {
      console.error('Feature toggle error', err);
    }
  };

  const handleDeleteCampaign = async (campaignId, beneficiaryName, e) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Are you sure you want to delete or cancel the campaign for "${beneficiaryName}"? If donations have been made, it will be securely cancelled and funds held in escrow.`
    );
    if (!confirmed) return;

    try {
      await adminApi.deleteCampaign(campaignId, { reason: 'Deleted/cancelled by Administrator' });
      loadCampaigns();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete campaign.');
    }
  };

  const resolveThumbnail = (camp) => {
    if (camp?.images && camp.images.length > 0 && camp.images[0]?.url) {
      const u = camp.images[0].url;
      if (u.startsWith('http://') || u.startsWith('https://')) return u;
      return `http://localhost:5000${u.startsWith('/') ? '' : '/'}${u}`;
    }
    return DEFAULT_CARD_IMAGE;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'live':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Live</span>;
      case 'awaiting_platform':
      case 'awaiting_hospital':
        return <span className="bg-teal-100 text-[#00a296] text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Pending Review</span>;
      case 'needs_fix':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Needs Fix</span>;
      case 'goal_reached':
        return <span className="bg-purple-100 text-purple-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Goal Reached</span>;
      case 'cancelled':
        return <span className="bg-rose-100 text-rose-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Cancelled</span>;
      case 'hospital_rejected':
        return <span className="bg-rose-100 text-rose-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Rejected</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Medical Verification Queue
            </h1>
            <span className="text-[10px] font-bold bg-teal-100 text-[#00a296] px-2 py-0.5 rounded-full">
              Full Admin CRUD
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Review hospital IPD estimates, check doctor credentials, approve, edit, or directly create medical fundraisers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-black text-white bg-[#00a296] hover:bg-[#00877d] rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>

          <button
            onClick={loadCampaigns}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Filter Bar & Quick Status Tabs */}
      <div className="space-y-4">
        {/* Status Switcher Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'awaiting_platform', label: '⏳ Pending Review', count: null },
            { id: 'live', label: '🟢 Live Active Cases', count: null },
            { id: 'needs_fix', label: '⚠️ Needs Fix Revisions', count: null },
            { id: 'goal_reached', label: '🎯 Goal Reached', count: null },
            { id: 'all', label: '📋 All Cases', count: null }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-200/60 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Category Bar */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Patient Name, Diagnosis, or Hospital..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 font-medium"
            />
          </form>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-56 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:outline-none"
          >
            <option value="">All Medical Categories</option>
            <option value="Cancer Care">Cancer Care</option>
            <option value="Child Health & NICU">Child Health & NICU</option>
            <option value="Heart Surgery">Heart Surgery</option>
            <option value="Organ Transplant">Organ Transplant</option>
            <option value="Emergency ICU & Trauma">Emergency ICU & Trauma</option>
            <option value="General">General Medical</option>
          </select>
        </div>
      </div>

      {/* 3. Campaigns List / Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-[#00a296]" />
            <span>Scanning patient cases...</span>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
              <Stethoscope className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">No campaigns found</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? 'No fundraisers match your search query.'
                : 'There are currently no cases in this queue category.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Patient Case</th>
                  <th className="py-3 px-4">Hospital / Clinic</th>
                  <th className="py-3 px-4">Medical Diagnosis</th>
                  <th className="py-3 px-4">Progress (₹)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Featured</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.map((camp) => {
                  const raisedRupees = (camp.raisedAmount || 0) / 100;
                  const targetRupees = (camp.targetAmount || 1) / 100;
                  const percent = Math.min(100, Math.round((raisedRupees / targetRupees) * 100));

                  return (
                    <tr 
                      key={camp._id}
                      onClick={() => setInspectCampaignId(camp._id)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      {/* Patient & Thumbnail */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveThumbnail(camp)}
                            alt={camp.beneficiaryName}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <p className="font-extrabold text-slate-900 line-clamp-1">
                              {camp.beneficiaryName || 'Unnamed Patient'}
                            </p>
                            <span className="text-[10px] text-slate-400 block">
                              Age: {camp.beneficiaryAge || 'N/A'} yrs • {camp.category || 'General'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Hospital Column */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <Hospital className="w-3.5 h-3.5 text-[#00a296] shrink-0" />
                          <span>{camp.hospitalName || 'City Hospital'}</span>
                        </div>
                      </td>

                      {/* Diagnosis Column */}
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-600 max-w-xs truncate block">
                          {camp.diagnosis || 'Medical treatment'}
                        </span>
                      </td>

                      {/* Funding Progress Column */}
                      <td className="py-3 px-4">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                            <span className="text-emerald-700">₹{raisedRupees.toLocaleString('en-IN')}</span>
                            <span className="text-slate-400 font-medium">₹{targetRupees.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="w-28 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-4 text-center">
                        {getStatusBadge(camp.status)}
                      </td>

                      {/* Featured Star Toggle */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={(e) => handleToggleFeature(camp._id, camp.isFeatured, e)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            camp.isFeatured ? 'text-amber-500 hover:bg-amber-50' : 'text-slate-300 hover:text-slate-500'
                          }`}
                          title={camp.isFeatured ? 'Featured on home' : 'Click to feature'}
                        >
                          <Star className={`w-4 h-4 ${camp.isFeatured ? 'fill-amber-400' : ''}`} />
                        </button>
                      </td>

                      {/* Action Buttons (CRUD) */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setInspectCampaignId(camp._id)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-[#00a296] hover:bg-teal-50 transition-colors cursor-pointer"
                            title="Inspect & Verify Medical Papers"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingCampaign(camp)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Edit Campaign Details"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleDeleteCampaign(camp._id, camp.beneficiaryName, e)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete or Cancel Campaign"
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* 4. Table Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total cases)</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Inspection Modal */}
      {inspectCampaignId && (
        <CampaignInspectModal
          campaignId={inspectCampaignId}
          onClose={() => setInspectCampaignId(null)}
          onRefresh={loadCampaigns}
        />
      )}

      {/* 6. Create / Edit Campaign Modal */}
      {(showCreateModal || editingCampaign) && (
        <CampaignFormModal
          campaign={editingCampaign}
          onClose={() => {
            setShowCreateModal(false);
            setEditingCampaign(null);
          }}
          onRefresh={loadCampaigns}
        />
      )}
    </div>
  );
}
