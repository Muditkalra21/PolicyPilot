import axios from 'axios';

// In development, default to localhost:8000. In production, default to the same origin (unified hosting).
const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : window.location.origin);

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    // Prevent hung requests from freezing the UI indefinitely
    timeout: 120_000, // 2 minutes (LLM calls can be slow)
});

// ── Global error interceptor ──────────────────────────────────────────────
// Normalises error messages so every page can show err.message without extra logic
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            // Server responded with a non-2xx status
            const detail = error.response.data?.detail;
            error.message = Array.isArray(detail)
                ? detail.map((d) => d.msg || JSON.stringify(d)).join('; ')
                : detail || `Server error (${error.response.status})`;
        } else if (error.request) {
            // Request was made but no response received (offline / timeout)
            error.message = error.code === 'ECONNABORTED'
                ? 'Request timed out. The server may be under load — please try again.'
                : 'Cannot reach the backend. Make sure FastAPI is running.';
        }
        return Promise.reject(error);
    }
);

export const api = {
    // System Health
    getStatus: () => apiClient.get('/status').then(res => res.data),

    // Feature 11: Policy Management
    getPolicies: (type = null) =>
        apiClient.get('/policies', { params: { policy_type: type } }).then(res => res.data),

    uploadPolicy: (formData) =>
        apiClient.post('/policies/ingest', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }).then(res => res.data),

    // Feature 12: Chat & General Query
    queryAssistant: (data) => apiClient.post('/query', data).then(res => res.data),

    // Feature 1: Multi-Policy Compare
    comparePolicies: (data) => apiClient.post('/compare', data).then(res => res.data),

    // Feature 14: Claim Checklist
    getClaimChecklist: (data) => apiClient.post('/claim-checklist', data).then(res => res.data),

    // Feature 15/Feature 3: Exclusions
    getExclusions: (data) => apiClient.post('/exclusions', data).then(res => res.data),
    checkExcluded: (data) => apiClient.post('/is-excluded', data).then(res => res.data),

    // Feature 13: Bill Analysis
    analyseBill: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.post('/analyse-bill', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 180_000, // 3 minutes for vision model inference
        }).then(res => res.data);
    }
};
