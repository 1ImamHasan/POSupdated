process.env.JWT_ACCESS_SECRET  = 'test_access_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.NODE_ENV = 'test';

const request  = require('supertest');
const jwt      = require('jsonwebtoken');
const { connectTestDB, clearCollections, disconnectTestDB } = require('./testHelper');

let app;

function makeToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, isActive: user.isActive },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '1h' }
  );
}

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

let adminCounter = 0;
async function seedAdmin(overrides = {}) {
  const User = require('../features/users/model/User');
  adminCounter += 1;
  return User.create({
    name: 'Admin', email: `admin${adminCounter}_${Date.now()}@test.com`, password: 'pass1234',
    role: 'admin', isActive: true,
    ...overrides,
  });
}

describe('PUT /api/auth/profile', () => {
  it('updates name only', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Updated Admin' });
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Updated Admin');
  });

  it('rejects password change without currentPassword', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ newPassword: 'newpass123' });
    expect(res.status).toBe(400);
  });

  it('rejects password change with wrong currentPassword', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ currentPassword: 'wrongpass', newPassword: 'newpass123' });
    expect(res.status).toBe(400);
  });

  it('rejects new password shorter than 8 characters', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ currentPassword: 'pass1234', newPassword: 'short' });
    expect(res.status).toBe(400);
  });

  it('updates password successfully with correct currentPassword', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ currentPassword: 'pass1234', newPassword: 'newpass123' });
    expect(res.status).toBe(200);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: admin.email, password: 'newpass123' });
    expect(loginRes.status).toBe(200);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app)
      .put('/api/auth/profile')
      .send({ name: 'X' });
    expect(res.status).toBe(401);
  });
});
