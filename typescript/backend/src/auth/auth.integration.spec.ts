import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';

describe('Auth Integration Tests', () => {
  let app: INestApplication;
  let authToken: string;
  let userId: number;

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

  describe('Registration & Login Flow', () => {
    it('should register a new user', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'testuser',
          email: 'test@example.com',
          password: 'TestPass123!',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body.user.name).toBe('testuser');

      userId = response.body.user.id;
      authToken = response.body.accessToken;
    });

    it('should login with correct credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'testuser',
          password: 'TestPass123!',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body.user.name).toBe('testuser');
    });

    it('should reject login with wrong password', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'testuser',
          password: 'WrongPassword123!',
        });

      expect(response.status).toBe(401);
    });

    it('should reject login with nonexistent user', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          nameOrEmail: 'nonexistent',
          password: 'Password123!',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('Protected Routes', () => {
    it('should get current user with valid token', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(userId);
    });

    it('should reject request without token', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/users/me');

      expect(response.status).toBe(401);
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', 'Bearer invalid_token');

      expect(response.status).toBe(401);
    });
  });

  describe('Password Reset Flow', () => {
    it('should generate reset code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/reset-code')
        .send({
          email: 'test@example.com',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('code');
    });

    it('should reset password with valid code', async () => {
      // First generate reset code
      const codeResponse = await request(app.getHttpServer())
        .post('/api/auth/reset-code')
        .send({
          email: 'test@example.com',
        });

      const resetCode = codeResponse.body.code;

      // Then reset password
      const response = await request(app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          email: 'test@example.com',
          code: resetCode,
          newPassword: 'NewPass123!',
        });

      expect(response.status).toBe(200);
    });

    it('should reject reset with invalid code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          email: 'test@example.com',
          code: 'invalid_code',
          newPassword: 'NewPass123!',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('Stake & Draw Flow', () => {
    it('should get all pots', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/pots')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should place a stake on a pot', async () => {
      // Get pots first
      const potsResponse = await request(app.getHttpServer())
        .get('/api/pots')
        .set('Authorization', `Bearer ${authToken}`);

      const potId = potsResponse.body[0].id;

      // Place stake
      const response = await request(app.getHttpServer())
        .post('/api/participations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          potId,
          stake: 2,
        });

      expect(response.status).toBe(201);
      expect(response.body.stake).toBe(2);
      expect(response.body.potId).toBe(potId);
    });

    it('should get user stakes', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/participations/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should reject stake exceeding tickets', async () => {
      const potsResponse = await request(app.getHttpServer())
        .get('/api/pots')
        .set('Authorization', `Bearer ${authToken}`);

      const potId = potsResponse.body[0].id;

      const response = await request(app.getHttpServer())
        .post('/api/participations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          potId,
          stake: 9999,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('Audit Logging', () => {
    it('should get audit logs with valid token', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/audit')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should filter audit logs by event type', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/audit?eventType=LOGIN')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});
