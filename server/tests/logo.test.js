process.env.JWT_ACCESS_SECRET  = 'test_access_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const jwt     = require('jsonwebtoken');
const { connectTestDB, clearCollections, disconnectTestDB } = require('./testHelper');

let app;

function makeToken(user) {
  return jwt.sign(
    { id: user._id, isActive: user.isActive },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '1h' }
  );
}

beforeAll(async () => {
  await connectTestDB();
  app = require('../server');
});
afterAll(async () => { await disconnectTestDB(); });
afterEach(async () => { await clearCollections(); });

async function seedAdmin() {
  const User = require('../features/users/model/User');
  return User.create({ name: 'Admin', email: `admin_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`, password: 'pass1234', isActive: true });
}

describe('POST /api/logo', () => {
  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).post('/api/logo');
    expect(res.status).toBe(401);
  });

  it('returns 400 when no file uploaded', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(400);
  });

  it('uploads a logo and returns logoUrl', async () => {
    const admin = await seedAdmin();
    const validPngBuffer = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
      Buffer.from('fake-image-data'),
    ]);
    const res = await request(app)
      .post('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .attach('logo', validPngBuffer, { filename: 'test.png', contentType: 'image/png' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('logoUrl');
    expect(res.body.logoUrl).toMatch(/^\/uploads\/shop-logo/);
  });

  it('rejects a non-image file', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .attach('logo', Buffer.from('not an image'), { filename: 'test.txt', contentType: 'text/plain' });
    expect(res.status).not.toBe(200);
  });

  it('rejects an SVG file (ISS-039)', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .attach('logo', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), { filename: 'test.svg', contentType: 'image/svg+xml' });
    expect(res.status).toBe(400);
  });

  it('rejects a fake image with invalid magic bytes (ISS-039)', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .attach('logo', Buffer.from('plain text content claiming to be png'), { filename: 'fake.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/logo', () => {
  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).delete('/api/logo');
    expect(res.status).toBe(401);
  });

  it('removes logo even if none exists', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .delete('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message');
  });

  it('removes an uploaded logo', async () => {
    const admin = await seedAdmin();
    const validPngBuffer = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
      Buffer.from('fake-image-data'),
    ]);
    await request(app)
      .post('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .attach('logo', validPngBuffer, { filename: 'test.png', contentType: 'image/png' });

    const res = await request(app)
      .delete('/api/logo')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
  });
});
