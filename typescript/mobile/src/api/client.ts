import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { AuthResponse, User, Pot, Draw, Participation, AuditLog } from '../types';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.100:3000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 10000,
    });

    // Request interceptor: Add token to headers
    this.client.interceptors.request.use(async (config) => {
      const token = await SecureStore.getItemAsync('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor: Handle 401
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await SecureStore.deleteItemAsync('authToken');
          // Trigger logout in app
        }
        return Promise.reject(error);
      },
    );
  }

  /**
   * baseURL already ends in /api, but several screens pass paths that include it.
   * Strip the duplicate so both spellings work.
   */
  private path(url: string): string {
    return url.startsWith('/api/') ? url.slice(4) : url;
  }

  // Generic verbs — used by screens that talk to endpoints without a typed wrapper
  async get<T = any>(url: string): Promise<T> {
    const response = await this.client.get<T>(this.path(url));
    return response.data;
  }

  async post<T = any>(url: string, body?: unknown): Promise<T> {
    const response = await this.client.post<T>(this.path(url), body);
    return response.data;
  }

  async patch<T = any>(url: string, body?: unknown): Promise<T> {
    const response = await this.client.patch<T>(this.path(url), body);
    return response.data;
  }

  async delete<T = any>(url: string): Promise<T> {
    const response = await this.client.delete<T>(this.path(url));
    return response.data;
  }

  // Payments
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

  // Auth
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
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

  // Users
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

  // Pots
  async getPots(): Promise<Pot[]> {
    const response = await this.client.get<Pot[]>('/pots');
    return response.data;
  }

  async getPot(id: number): Promise<Pot> {
    const response = await this.client.get<Pot>(`/pots/${id}`);
    return response.data;
  }

  // Stakes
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

  // Draws
  async getLatestDraws(limit: number = 5): Promise<Draw[]> {
    const response = await this.client.get<Draw[]>(`/draws?limit=${limit}`);
    return response.data;
  }

  // Audit
  async getAuditLogs(eventType?: string, userId?: number, limit: number = 100): Promise<AuditLog[]> {
    let url = `/audit?limit=${limit}`;
    if (eventType) url += `&eventType=${eventType}`;
    if (userId) url += `&userId=${userId}`;

    const response = await this.client.get<AuditLog[]>(url);
    return response.data;
  }
}

export const client = new ApiClient();
