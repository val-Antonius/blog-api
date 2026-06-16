import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('Auth E2E', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let accessToken: string;

  // Setup: jalankan app test sekali sebelum semua test
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Harus sama dengan main.ts agar validasi berjalan di test
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.setGlobalPrefix('api');

    await app.init();

    // Ambil DataSource untuk cleanup database
    dataSource = moduleFixture.get<DataSource>(DataSource);
  });

  // Cleanup: hapus semua data test & tutup koneksi setelah semua test selesai
  afterAll(async () => {
    await dataSource.query('DELETE FROM comments');
    await dataSource.query('DELETE FROM posts');
    await dataSource.query('DELETE FROM users');
    await app.close();
  });

  // ===========================
  // REGISTER
  // ===========================
  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'e2e@example.com',
          name: 'E2E User',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Registration successful');
      expect(res.body.user).toHaveProperty('id');
      expect(res.body.user.email).toBe('e2e@example.com');
      expect(res.body.user).not.toHaveProperty('password'); // password tidak ter-expose
    });

    it('should reject duplicate email', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'e2e@example.com', // email sama
          name: 'E2E User 2',
          password: 'password123',
        });

      expect(res.status).toBe(409); // Conflict
      expect(res.body.message).toBe('Email already registered');
    });

    it('should reject invalid email format', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'bukan-email',
          name: 'Test',
          password: 'password123',
        });

      expect(res.status).toBe(400); // Bad Request dari ValidationPipe
    });

    it('should reject password shorter than 6 characters', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'new@example.com',
          name: 'Test',
          password: '123', // terlalu pendek
        });

      expect(res.status).toBe(400);
    });
  });

  // ===========================
  // LOGIN
  // ===========================
  describe('POST /api/auth/login', () => {
    it('should login and return JWT token', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'e2e@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Login successful');
      expect(res.body).toHaveProperty('access_token');
      expect(typeof res.body.access_token).toBe('string');

      // Simpan token untuk dipakai test berikutnya
      accessToken = res.body.access_token;
    });

    it('should reject wrong password', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'e2e@example.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401); // Unauthorized
      expect(res.body.message).toBe('Invalid credentials');
    });

    it('should reject non-existent email', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'tidakada@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(401);
    });
  });

  // ===========================
  // PROTECTED ROUTE — JWT
  // ===========================
  describe('GET /api/auth/profile', () => {
    it('should return profile when token is valid', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.email).toBe('e2e@example.com');
      expect(res.body).not.toHaveProperty('password');
    });

    it('should return 401 when no token provided', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/profile');
      // Tidak ada Authorization header

      expect(res.status).toBe(401);
    });

    it('should return 401 when token is invalid', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer tokenpalsu.tidak.valid');

      expect(res.status).toBe(401);
    });
  });

  // ===========================
  // PROTECTED ROUTE — POST CRUD
  // ===========================
  describe('POST /api/posts (protected)', () => {
    it('should create post when authenticated', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/posts')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'E2E Test Post',
          content: 'Ini post dari e2e test',
          isPublished: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('E2E Test Post');
      expect(res.body).toHaveProperty('id');
    });

    it('should reject post creation without token', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/posts')
        .send({
          title: 'Post Tanpa Auth',
          content: 'Seharusnya ditolak',
        });

      expect(res.status).toBe(401);
    });
  });
});