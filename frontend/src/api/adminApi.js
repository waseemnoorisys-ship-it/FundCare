import { api } from './client';

export const adminApi = {
  // Phase 1: Overview & Audit Logs
  getOverviewStats: () => api.get('/admin/overview-stats'),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),

  // Phase 2: Campaign Review Queue & Admin CRUD
  getCampaigns: (params) => api.get('/admin/campaigns', { params }),
  getCampaignById: (id) => api.get(`/admin/campaigns/${id}`),
  createCampaign: (payload) => api.post('/admin/campaigns', payload),
  updateCampaign: (id, payload) => api.put(`/admin/campaigns/${id}`, payload),
  deleteCampaign: (id, payload) => api.delete(`/admin/campaigns/${id}`, { data: payload }),
  approveCampaign: (id, payload) => api.post(`/admin/campaigns/${id}/approve`, payload),
  rejectCampaign: (id, payload) => api.post(`/admin/campaigns/${id}/reject`, payload),
  featureCampaign: (id, payload) => api.patch(`/admin/campaigns/${id}/feature`, payload),

  // Phase 3: Hospital Escrow & Payouts
  getEscrowSummary: () => api.get('/admin/escrow/summary'),
  getPayouts: (params) => api.get('/admin/payouts', { params }),
  requestPayout: (payload) => api.post('/admin/payouts/request', payload),
  releasePayout: (id, payload) => api.post(`/admin/payouts/${id}/release`, payload),

  // Phase 4: User & Security Management
  getUsers: (params) => api.get('/admin/users', { params }),
  unlockUser: (id) => api.post(`/admin/users/${id}/unlock`),
  updateUserStatus: (id, payload) => api.post(`/admin/users/${id}/status`, payload)
};
