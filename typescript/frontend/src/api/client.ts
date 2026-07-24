/// <reference types="vite/client" />
import axios, { AxiosInstance } from 'axios';
import { AuthResponse, User, Pot, Draw, AuditLog, Participation } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle 401 errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('accessToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      },
    );
  }

  // Auth endpoints
  async register(
    name: string,
    email: string,
    password: string,
  ): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/register', {
      name,
      email,
      password,
    });
    return response.data;
  }

  async login(nameOrEmail: string, password: string): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/login', {
      nameOrEmail,
      password,
    });
    return response.data;
  }

  async generateResetCode(email: string): Promise<{ code: string }> {
    const response = await this.client.post<{ code: string }>(
      '/auth/reset-code',
      { email },
    );
    return response.data;
  }

  async resetPassword(
    email: string,
    code: string,
    newPassword: string,
  ): Promise<void> {
    await this.client.post('/auth/reset-password', {
      email,
      code,
      newPassword,
    });
  }

  // Users endpoints
  async getMe(): Promise<User> {
    const response = await this.client.get<User>('/users/me');
    return response.data;
  }

  async updateProfile(updates: Partial<User>): Promise<User> {
    const response = await this.client.patch<User>('/users/me', updates);
    return response.data;
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await this.client.post('/users/change-password', {
      oldPassword,
      newPassword,
    });
  }

  async addTicket(): Promise<User> {
    const response = await this.client.post<User>('/users/ticket');
    return response.data;
  }

  // Pots endpoints
  async getPots(): Promise<Pot[]> {
    const response = await this.client.get<Pot[]>('/pots');
    return response.data;
  }

  async getPot(id: number): Promise<Pot> {
    const response = await this.client.get<Pot>(`/pots/${id}`);
    return response.data;
  }

  // Stakes endpoints
  async placeStake(potId: number, stake: number): Promise<Participation> {
    const response = await this.client.post<Participation>('/participations', {
      potId,
      stake,
    });
    return response.data;
  }

  async getMyStakes(): Promise<Participation[]> {
    const response = await this.client.get<Participation[]>('/participations/me');
    return response.data;
  }

  // Draws endpoints
  async getLatestDraws(limit: number = 5): Promise<Draw[]> {
    const response = await this.client.get<Draw[]>(`/draws?limit=${limit}`);
    return response.data;
  }

  // Audit endpoints
  async getAuditLogs(
    eventType?: string,
    userId?: number,
    limit: number = 100,
  ): Promise<AuditLog[]> {
    const params = new URLSearchParams();
    if (eventType) params.append('eventType', eventType);
    if (userId) params.append('userId', userId.toString());
    params.append('limit', limit.toString());

    const response = await this.client.get<AuditLog[]>(
      `/audit?${params.toString()}`,
    );
    return response.data;
  }

  // Admin endpoints — the backend rejects these with 403 unless the account
  // is flagged as an administrator.
  async getAdminWithdrawals(status: string = 'PENDING'): Promise<any[]> {
    const response = await this.client.get<any[]>(
      `/admin/withdrawals?status=${encodeURIComponent(status)}`,
    );
    return response.data;
  }

  async approveWithdrawal(id: number): Promise<void> {
    await this.client.post(`/admin/withdrawals/${id}/approve`);
  }

  async rejectWithdrawal(id: number): Promise<void> {
    await this.client.post(`/admin/withdrawals/${id}/reject`);
  }

  async getPaymentStats(): Promise<any> {
    const response = await this.client.get('/admin/payments/stats');
    return response.data;
  }

  // Payment endpoints
  async getPaymentMethods(): Promise<any[]> {
    const response = await this.client.get<any[]>('/payments/payment-methods');
    return response.data;
  }

  async getPayPalAuthUrl(): Promise<{ authUrl: string }> {
    const response = await this.client.get<{ authUrl: string }>('/payments/oauth/paypal/auth-url');
    return response.data;
  }

  async getStripeAuthUrl(): Promise<{ authUrl: string }> {
    const response = await this.client.get<{ authUrl: string }>('/payments/oauth/stripe/auth-url');
    return response.data;
  }

  async disconnectPaymentMethod(methodId: number): Promise<void> {
    await this.client.post(`/payments/disconnect/${methodId}`);
  }

  async requestWithdrawal(amount: number, paymentMethodId: number): Promise<any> {
    const response = await this.client.post('/payments/withdrawals', {
      amount,
      paymentMethodId,
    });
    return response.data;
  }

  async getWithdrawals(): Promise<any[]> {
    const response = await this.client.get('/payments/withdrawals');
    return response.data;
  }

  async getWallet(): Promise<any> {
    const response = await this.client.get('/payments/wallet');
    return response.data;
  }

  // Generic HTTP methods for other endpoints
  async get(url: string): Promise<any> {
    const response = await this.client.get(url);
    return response.data;
  }

  async post(url: string, data?: any): Promise<any> {
    const response = await this.client.post(url, data);
    return response.data;
  }

  async patch(url: string, data?: any): Promise<any> {
    const response = await this.client.patch(url, data);
    return response.data;
  }

  async delete(url: string): Promise<any> {
    const response = await this.client.delete(url);
    return response.data;
  }
}

export const apiClient = new ApiClient();
export const client = apiClient;
