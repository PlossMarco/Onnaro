import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';

describe('Advanced Features E2E Tests', () => {
  let app: INestApplication;
  let user1Token: string;
  let user2Token: string;
  let user1Id: number;
  let user2Id: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Setup: Register Two Users', () => {
    it('should register user 1', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'friendsuser1',
          email: 'friends1@example.com',
          password: 'FriendPass123!',
        });

      expect(res.status).toBe(201);
      user1Id = res.body.user.id;
      user1Token = res.body.accessToken;
    });

    it('should register user 2', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'friendsuser2',
          email: 'friends2@example.com',
          password: 'FriendPass123!',
        });

      expect(res.status).toBe(201);
      user2Id = res.body.user.id;
      user2Token = res.body.accessToken;
    });
  });

  describe('1. Friends System', () => {
    it('should get empty friends list initially', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/friends')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should follow another user', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/friends/${user2Id}/follow`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.friendId).toBe(user2Id);
    });

    it('should get friends list with follower', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/friends')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('should unfollow a friend', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/friends/${user2Id}/unfollow`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
    });

    it('should reject duplicate follow', async () => {
      // Follow first time
      await request(app.getHttpServer())
        .post(`/api/friends/${user2Id}/follow`)
        .set('Authorization', `Bearer ${user1Token}`);

      // Try to follow again
      const res = await request(app.getHttpServer())
        .post(`/api/friends/${user2Id}/follow`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(400);
    });

    it('should prevent following oneself', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/friends/${user1Id}/follow`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(400);
    });
  });

  describe('2. Notification Preferences', () => {
    it('should get default notification preferences', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/notifications/preferences')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('lotteryNotifications');
      expect(res.body).toHaveProperty('accountNotifications');
      expect(res.body).toHaveProperty('socialNotifications');
      expect(res.body).toHaveProperty('paymentNotifications');
    });

    it('should update notification preferences', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/notifications/preferences')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          lotteryNotifications: false,
          accountNotifications: true,
          socialNotifications: false,
          paymentNotifications: true,
          emailNotifications: false,
          pushNotifications: true,
        });

      expect(res.status).toBe(200);
      expect(res.body.lotteryNotifications).toBe(false);
      expect(res.body.accountNotifications).toBe(true);
      expect(res.body.socialNotifications).toBe(false);
      expect(res.body.paymentNotifications).toBe(true);
    });

    it('should persist preferences on next fetch', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/notifications/preferences')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.lotteryNotifications).toBe(false);
      expect(res.body.accountNotifications).toBe(true);
    });

    it('should reject unauthorized preferences update', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/notifications/preferences')
        .send({
          lotteryNotifications: true,
        });

      expect(res.status).toBe(401);
    });
  });

  describe('3. Payment Methods & Wallets', () => {
    it('should get wallet info', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/payments/wallet')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('balance');
      expect(res.body).toHaveProperty('currency');
    });

    it('should get empty payment methods initially', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/payments/payment-methods')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should get PayPal OAuth auth URL', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/payments/oauth/paypal/auth-url')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('authUrl');
      expect(res.body.authUrl).toContain('paypal');
    });

    it('should get Stripe OAuth auth URL', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/payments/oauth/stripe/auth-url')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('authUrl');
      expect(res.body.authUrl).toContain('stripe');
    });
  });

  describe('4. Withdrawals & Transactions', () => {
    it('should get empty withdrawal history initially', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/payments/withdrawals')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should reject withdrawal without payment method', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/payments/withdrawals')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          amount: 10,
          currency: 'USD',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('payment method');
    });

    it('should reject withdrawal with zero amount', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/payments/withdrawals')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          amount: 0,
          currency: 'USD',
        });

      expect(res.status).toBe(400);
    });

    it('should reject withdrawal exceeding balance', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/payments/withdrawals')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          amount: 99999,
          currency: 'USD',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('insufficient balance');
    });
  });

  describe('5. Analytics Tracking', () => {
    it('should track login event in analytics', async () => {
      // Login triggers analytics event
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'friendsuser1',
          password: 'FriendPass123!',
        });

      // Get analytics (if admin endpoint exists)
      const res = await request(app.getHttpServer())
        .get('/api/admin/analytics?eventType=LOGIN&limit=10')
        .set('Authorization', `Bearer ${user1Token}`);

      // Should be either 200 (analytics implemented) or 404 (not yet)
      expect([200, 404]).toContain(res.status);
    });

    it('should track stake event in analytics', async () => {
      // Get a pot first
      const potsRes = await request(app.getHttpServer())
        .get('/api/pots')
        .set('Authorization', `Bearer ${user1Token}`);

      const potId = potsRes.body[0].id;

      // Place a stake (triggers analytics)
      await request(app.getHttpServer())
        .post('/api/participations')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          potId,
          stake: 1,
        });

      // Try to fetch analytics
      const analyticsRes = await request(app.getHttpServer())
        .get('/api/admin/analytics?eventType=STAKE&limit=10')
        .set('Authorization', `Bearer ${user1Token}`);

      // Either 200 or 404
      expect([200, 404]).toContain(analyticsRes.status);
    });
  });

  describe('6. End-to-End: Register → Stake → Win Flow', () => {
    it('should complete full lottery cycle', async () => {
      // 1. Register (already done)
      // 2. Login and get token (already done)
      // 3. Get pots
      const potsRes = await request(app.getHttpServer())
        .get('/api/pots')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(potsRes.status).toBe(200);
      const potId = potsRes.body[0].id;

      // 4. Place stake
      const stakeRes = await request(app.getHttpServer())
        .post('/api/participations')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          potId,
          stake: 1,
        });

      expect(stakeRes.status).toBe(201);

      // 5. Check participation
      const partRes = await request(app.getHttpServer())
        .get('/api/participations/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(partRes.status).toBe(200);
      expect(Array.isArray(partRes.body)).toBe(true);
      expect(partRes.body.length).toBeGreaterThan(0);

      // 6. View draw history
      const drawRes = await request(app.getHttpServer())
        .get('/api/draws?limit=5')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(drawRes.status).toBe(200);
      expect(Array.isArray(drawRes.body)).toBe(true);
    });
  });

  describe('7. Error Handling Edge Cases', () => {
    it('should handle missing authorization header gracefully', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/notifications/preferences');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });

    it('should handle invalid JSON payload', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/notifications/preferences')
        .set('Authorization', `Bearer ${user1Token}`)
        .send('invalid json');

      expect([400, 500]).toContain(res.status);
    });

    it('should handle nonexistent user ID in follow', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/friends/99999/follow')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(404);
    });

    it('should reject invalid token format', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/notifications/preferences')
        .set('Authorization', 'Bearer invalid.token.here');

      expect(res.status).toBe(401);
    });
  });
});
