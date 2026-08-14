import { describe, it, expect, vi, beforeEach } from 'vitest';
import { client } from './client';

// ApiClient calls axios.create() and then talks only to that instance, so
// mocking the axios default export alone leaves this.client undefined and the
// constructor dies on interceptors. The instance is what has to be mocked, and
// it has to carry the interceptor hooks the constructor registers.
// vi.hoisted is required because vi.mock is lifted above ordinary consts.
const mockedAxios = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
  interceptors: {
    request: { use: vi.fn() },
    response: { use: vi.fn() },
  },
}));

vi.mock('axios', () => ({
  default: { create: () => mockedAxios },
}));

describe('API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Authentication', () => {
    it('should register a user', async () => {
      const mockResponse = {
        user: { id: 1, name: 'test', email: 'test@example.com' },
        accessToken: 'token123',
      };

      mockedAxios.post.mockResolvedValue({ data: mockResponse });

      const result = await client.register('test', 'test@example.com', 'Pass123!');

      expect(result).toEqual(mockResponse);
      expect(mockedAxios.post).toHaveBeenCalledWith('/auth/register', expect.any(Object));
    });

    it('should login a user', async () => {
      const mockResponse = {
        user: { id: 1, name: 'test' },
        accessToken: 'token123',
      };

      mockedAxios.post.mockResolvedValue({ data: mockResponse });

      const result = await client.login('test', 'Pass123!');

      expect(result).toEqual(mockResponse);
    });
  });

  describe('Pots', () => {
    it('should fetch all pots', async () => {
      const mockPots = [
        { id: 1, name: 'Daily', prize: 100, runtime: 'TAG' },
        { id: 2, name: 'Weekly', prize: 500, runtime: 'WOCHE' },
      ];

      mockedAxios.get.mockResolvedValue({ data: mockPots });

      const result = await client.getPots();

      expect(result).toEqual(mockPots);
      expect(mockedAxios.get).toHaveBeenCalledWith('/pots');
    });

    it('should fetch single pot', async () => {
      const mockPot = { id: 1, name: 'Daily', prize: 100, runtime: 'TAG' };

      mockedAxios.get.mockResolvedValue({ data: mockPot });

      const result = await client.getPot(1);

      expect(result).toEqual(mockPot);
      expect(mockedAxios.get).toHaveBeenCalledWith('/pots/1');
    });
  });

  describe('Stakes', () => {
    it('should place a stake', async () => {
      const mockStake = { userId: 1, potId: 1, stake: 2 };

      mockedAxios.post.mockResolvedValue({ data: mockStake });

      const result = await client.placeStake(1, 2);

      expect(result).toEqual(mockStake);
      expect(mockedAxios.post).toHaveBeenCalledWith('/participations', { potId: 1, stake: 2 });
    });

    it('should get user stakes', async () => {
      const mockStakes = [{ userId: 1, potId: 1, stake: 2 }];

      mockedAxios.get.mockResolvedValue({ data: mockStakes });

      const result = await client.getMyStakes();

      expect(result).toEqual(mockStakes);
      expect(mockedAxios.get).toHaveBeenCalledWith('/participations/me');
    });
  });

  describe('Draws', () => {
    it('should get latest draws', async () => {
      const mockDraws = [
        { id: 1, potId: 1, userId: 1, payout: 100, drawing: '2026-01-01' },
      ];

      mockedAxios.get.mockResolvedValue({ data: mockDraws });

      const result = await client.getLatestDraws(5);

      expect(result).toEqual(mockDraws);
      expect(mockedAxios.get).toHaveBeenCalledWith('/draws?limit=5');
    });
  });

  describe('Audit Logs', () => {
    it('should get audit logs', async () => {
      const mockLogs = [
        { id: 1, eventType: 'LOGIN', userId: 1, timestamp: '2026-01-01' },
      ];

      mockedAxios.get.mockResolvedValue({ data: mockLogs });

      const result = await client.getAuditLogs('LOGIN', undefined, 10);

      expect(result).toEqual(mockLogs);
      expect(mockedAxios.get).toHaveBeenCalled();
    });
  });
});
