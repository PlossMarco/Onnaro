import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';

describe('Complete User Flow E2E Tests', () => {
  let app: INestApplication;
  let userId: number;
  let authToken: string;
  let potId: number;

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

  describe('1. Registration Flow', () => {
    it('should register new user with valid data', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'testuser123',
          email: 'testuser123@example.com',
          password: 'TestPassword123!',
        });

      expect(res.status).toBe(201);
      expect(res.body.user).toHaveProperty('id');
      expect(res.body).toHaveProperty('accessToken');

      userId = res.body.user.id;
      authToken = res.body.accessToken;
    });

    it('should reject duplicate username', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'testuser123',
          email: 'different@example.com',
          password: 'TestPassword123!',
        });

      expect(res.status).toBe(400);
    });

    it('should reject weak password', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'weakuser',
          email: 'weak@example.com',
          password: 'weak',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('2. Login Flow', () => {
    it('should login with correct credentials', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'testuser123',
          password: 'TestPassword123!',
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('accessToken');
      expect(res.body.user.consecutiveLoginDays).toBeGreaterThanOrEqual(1);
    });

    it('should reject wrong password', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'testuser123',
          password: 'WrongPassword123!',
        });

      expect(res.status).toBe(401);
    });

    it('should award login bonus', async () => {
      const loginRes = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'testuser123',
          password: 'TestPassword123!',
        });

      const userRes = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${loginRes.body.accessToken}`);

      expect(userRes.body.tickets).toBeGreaterThan(0);
    });
  });

  describe('3. Stake & Draw Flow', () => {
    it('should get all pots', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/pots')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      potId = res.body[0].id;
    });

    it('should place stake on pot', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/participations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          potId,
          stake: 1,
        });

      expect(res.status).toBe(201);
      expect(res.body.stake).toBe(1);
      expect(res.body.potId).toBe(potId);
    });

    it('should prevent duplicate stake on same pot', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/participations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          potId,
          stake: 2,
        });

      expect(res.status).toBe(400);
    });

    it('should reject stake exceeding tickets', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/participations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          potId: potId + 1,
          stake: 9999,
        });

      expect(res.status).toBe(400);
    });

    it('should get user stakes', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/participations/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });
  });

  describe('4. Draw History', () => {
    it('should get latest draws', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/draws?limit=10')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('5. Profile Management', () => {
    it('should get current user profile', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(userId);
      expect(res.body.name).toBe('testuser123');
    });

    it('should update profile', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          email: 'newemail@example.com',
        });

      expect(res.status).toBe(200);
      expect(res.body.email).toBe('newemail@example.com');
    });

    it('should change password', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          oldPassword: 'TestPassword123!',
          newPassword: 'NewPassword456!',
        });

      expect(res.status).toBe(200);
    });

    it('should login with new password', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'testuser123',
          password: 'NewPassword456!',
        });

      expect(res.status).toBe(200);
    });
  });

  describe('6. Password Reset Flow', () => {
    it('should generate reset code', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/reset-code')
        .send({
          email: 'testuser123@example.com',
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('code');
    });

    it('should reset password with code', async () => {
      const codeRes = await request(app.getHttpServer())
        .post('/api/auth/reset-code')
        .send({
          email: 'testuser123@example.com',
        });

      const code = codeRes.body.code;

      const resetRes = await request(app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          email: 'testuser123@example.com',
          code,
          newPassword: 'AnotherPassword789!',
        });

      expect(resetRes.status).toBe(200);
    });

    it('should reject expired/invalid code', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          email: 'testuser123@example.com',
          code: 'invalid_code_12345',
          newPassword: 'NewPass789!',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('7. Audit Logging', () => {
    it('should track login events', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/audit?eventType=LOGIN&limit=10')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should filter audit logs by user', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/audit?userId=${userId}&limit=100`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should track stake events', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/audit?eventType=STAKE&limit=10')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('8. Access Control', () => {
    it('should reject requests without token', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users/me');

      expect(res.status).toBe(401);
    });

    it('should reject requests with invalid token', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', 'Bearer invalid_token');

      expect(res.status).toBe(401);
    });

    it('should allow access with valid token', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
    });
  });
});
