// API Client for Emerging Tech Register
const API_BASE = '/api';

const api = {
  async get(path, params = {}) {
    const url = new URL(`${API_BASE}${path}`, window.location.origin);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) {
        url.searchParams.set(k, v);
      }
    });

    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: { message: 'Network error' } }));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }
    return res.json();
  },

  // Technologies
  async getTechnologies(params) {
    return this.get('/technologies', params);
  },

  async getTechnology(slug) {
    return this.get(`/technologies/${slug}`);
  },

  async searchTechnologies(q) {
    return this.get('/technologies/search', { q });
  },

  // Risk Assessments
  async getRiskAssessments(params) {
    return this.get('/risk-assessments', params);
  },

  async getRiskAssessment(id) {
    return this.get(`/risk-assessments/${id}`);
  },

  // Dashboard
  async getDashboardStats() {
    return this.get('/dashboard/stats');
  },

  // Domains
  async getDomains() {
    return this.get('/domains');
  },

  async getInsuranceLines() {
    return this.get('/domains/insurance-lines');
  }
};
