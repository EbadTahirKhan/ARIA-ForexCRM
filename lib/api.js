// lib/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

api.interceptors.response.use(
  res => res.data,
  err => Promise.reject(new Error(err.response?.data?.error || err.message))
)

export const leadsApi = {
  getAll:      (params) => api.get('/leads', { params }),
  getById:     (id)     => api.get(`/leads/${id}`),
  create:      (data)   => api.post('/leads', data),
  update:      (id, d)  => api.patch(`/leads/${id}`, d),
  getCallLogs: (id)     => api.get(`/leads/${id}/call-logs`),
}

export const importApi = {
  upload: (form) => api.post('/import', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

export const callsApi = {
  // Pass full lead so the API doesn't need to look it up from static data
  initiate: (lead) => api.post('/calls/initiate', {
    leadId: lead.id,
    name:   lead.name,
    phone:  lead.fullPhone,
    status: lead.status,
  }),
  shortlist: (threshold) => api.post('/shortlist', { threshold }),
}

export default api
