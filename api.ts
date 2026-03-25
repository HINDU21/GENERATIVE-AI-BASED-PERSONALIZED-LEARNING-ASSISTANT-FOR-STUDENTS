
import { User } from '../types';

const API_URL = 'http://localhost:5000/api';

export const login = async (email: string, password: string): Promise<{ token: string; user: User }> => {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
 
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
    }

    return response.json();
};

export const register = async (name: string, email: string, password: string): Promise<{ token: string; user: User }> => {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
    }

    return response.json();
};

export const fetchUser = async (token: string): Promise<{ user: User }> => {
    const response = await fetch(`${API_URL}/user/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch user');
    }

    return response.json();
};

export const updateUserProgress = async (token: string, progress: any) => {
    const response = await fetch(`${API_URL}/user/progress`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(progress),
    });

    if (!response.ok) {
        throw new Error('Failed to update progress');
    }

    return response.json();
};
