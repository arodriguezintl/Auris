import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, LoginResponse } from '@medisync/shared';
import api from '../lib/api';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (credentials: any) => Promise<void>;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            login: async (credentials) => {
                try {
                    const response = await api.post<LoginResponse>('/api/auth/login', credentials);
                    const { token, user } = response.data;
                    localStorage.setItem('token', token);
                    set({ user, token, isAuthenticated: true });
                } catch (error) {
                    throw error;
                }
            },
            logout: () => {
                localStorage.removeItem('token');
                set({ user: null, token: null, isAuthenticated: false });
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);
