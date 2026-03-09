import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    headers: {
        'Content-Type': 'application/json',
    },
});

import { useAuthStore } from '../store/auth.store';

api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        // Extract tenant ID from zustand store since auth context runs client-side mostly
        const tenantId = useAuthStore.getState().user?.tenantId;
        if (tenantId) {
            config.headers['x-tenant-id'] = tenantId;
        }
    }
    return config;
});

export default api;
