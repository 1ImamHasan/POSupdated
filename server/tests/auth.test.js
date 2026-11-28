process.env.JWT_ACCESS_SECRET  = 'test_access_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const mongoose = require('mongoose');
const { connectTestDB, clearCollections, disconnectTestDB } = require('./testHelper');

let app;

beforeAll(async () => {
  await connectTestDB();
  app = require('../server');
});

afterAll(async () => {
  await disconnectTestDB();
});

afterEach(async () => {
  await clearCollections();
});

describe('POST /api/auth/login', () => {
  it('returns 400 if email is missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ password: 'abc123' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  it('returns 400 if password is missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com' });
    expect(res.status).toBe(400);
  });

  it('returns 401 for unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('returns accessToken and no password on valid login', async () => {
    const User = require('../features/users/model/User');
    await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin',
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body.user).not.toHaveProperty('password');
    expect(res.headers['set-cookie']).toBeDefined(); // refresh token cookie
  });

  it('returns 403 for deactivated account', async () => {
    const User = require('../features/users/model/User');
    await User.create({
      name: 'Deactivated',
      email: 'inactive@test.com',
      password: 'password123',
      role: 'cashier',
      isActive: false,
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'inactive@test.com', password: 'password123' });

    expect(res.status).toBe(403);
  });
});

describe('POST /api/auth/refresh', () => {
  it('returns 401 with no cookie', async () => {
    const res = await request(app).post('/api/auth/refresh');
    expect(res.status).toBe(401);
  });

  it('rotates refresh token and returns new accessToken', async () => {
    const User = require('../features/users/model/User');
    await User.create({
      name: 'Refresh User',
      email: 'refresh@test.com',
      password: 'password123',
      role: 'admin',
    });

    // Login to get the cookie
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'refresh@test.com', password: 'password123' });

    const cookie = loginRes.headers['set-cookie'];

    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', cookie);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body).toHaveProperty('accessToken');
  });
});

describe('POST /api/auth/logout', () => {
  it('clears the refresh token cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    // Cookie should be cleared
    const cookies = res.headers['set-cookie'] || [];
    const cleared = cookies.some(c => c.includes('refreshToken=;') || c.includes('refreshToken=,') || c.includes('Expires=Thu, 01 Jan 1970'));
    expect(cleared).toBe(true);
  });
});
