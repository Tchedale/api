import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Auth & RBAC (e2e)', () => {
  let app: INestApplication;
  let jwtToken: string;
  let adminToken: string;
  let merchantToken: string;
  let clientToken: string = '';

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

  describe('Authentication', () => {
    it('should login and get JWT token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'password123',
        })
        .expect(200);

      expect(response.body.access_token).toBeDefined();
      adminToken = response.body.access_token;
    });

    it('should fail with invalid credentials', async () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });
  });

  describe('JWT Guard - Protected Routes', () => {
    it('should access protected route with valid token', async () => {
      return request(app.getHttpServer())
        .get('/test/client')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('should reject request without token', async () => {
      return request(app.getHttpServer()).get('/test/client').expect(401);
    });

    it('should reject request with invalid token', async () => {
      return request(app.getHttpServer())
        .get('/test/client')
        .set('Authorization', 'Bearer invalid_token')
        .expect(401);
    });
  });

  describe('RBAC - Role-Based Access Control', () => {
    it('should allow public route without token', async () => {
      return request(app.getHttpServer())
        .get('/test/public')
        .expect(200)
        .expect('PUBLIC');
    });

    it('should allow ADMIN to access admin route', async () => {
      return request(app.getHttpServer())
        .get('/test/admin')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect('ADMIN OK');
    });

    it('should forbid CLIENT from accessing ADMIN route', async () => {
      // Supposons que vous avez un token CLIENT
      return request(app.getHttpServer())
        .get('/test/admin')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(403);
    });

    it('should allow CLIENT to access client route', async () => {
      return request(app.getHttpServer())
        .get('/test/client')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200)
        .expect('CLIENT OK');
    });
  });
});
