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

describe('GET /api/settings', () => {
  it('returns default settings when none exist', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/settings')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('shopName');
    expect(res.body).toHaveProperty('currencySymbol');
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(401);
  });
});

describe('PUT /api/settings', () => {
  it('admin can update settings', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ shopName: 'My Shop', currencySymbol: '$', invoicePrefix: 'INV', lowStockThreshold: 10 });
    expect(res.status).toBe(200);
    expect(res.body.shopName).toBe('My Shop');
    expect(res.body.currencySymbol).toBe('$');
  });

  it('settings persist after update', async () => {
    const admin = await seedAdmin();
    await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ shopName: 'Barakah Store', invoicePrefix: 'BRK', lowStockThreshold: 5 });
    const res = await request(app)
      .get('/api/settings')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.shopName).toBe('Barakah Store');
    expect(res.body.invoicePrefix).toBe('BRK');
  });
});

describe('PUT /api/settings (update existing branch)', () => {
  it('updates existing settings document on second PUT call', async () => {
    const admin = await seedAdmin();

    // First PUT creates the settings document (none exists yet)
    const firstRes = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ shopName: 'First Shop', invoicePrefix: 'FS', lowStockThreshold: 5 });
    expect(firstRes.status).toBe(200);
    expect(firstRes.body.shopName).toBe('First Shop');

    // Second PUT should hit the "existing settings" branch (Object.assign + save)
    const secondRes = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ shopName: 'Second Shop', invoicePrefix: 'SS', lowStockThreshold: 8 });
    expect(secondRes.status).toBe(200);
    expect(secondRes.body.shopName).toBe('Second Shop');
    expect(secondRes.body.invoicePrefix).toBe('SS');
    // Same document should have been updated, not a new one created
    expect(secondRes.body._id).toBe(firstRes.body._id);
  });

  it('returns 401 for unauthenticated PUT request', async () => {
    const res = await request(app)
      .put('/api/settings')
      .send({ shopName: 'X' });
    expect(res.status).toBe(401);
  });
});
