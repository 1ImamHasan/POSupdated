process.env.JWT_ACCESS_SECRET  = 'test_access_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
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

async function seedAdmin() {
  const User = require('../features/users/model/User');
  return User.create({ name: 'Admin', email: `admin_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`, password: 'pass1234', role: 'admin', isActive: true });
}

async function seedSupplier(overrides = {}) {
  const Supplier = require('../features/suppliers/model/Supplier');
  return Supplier.create({
    name: 'Global Traders', phone: '01711000001', email: 'gt@test.com', address: 'Dhaka',
    ...overrides,
  });
}

describe('GET /api/suppliers', () => {
  it('returns supplier list for admin', async () => {
    const admin = await seedAdmin();
    await seedSupplier();
    const res = await request(app)
      .get('/api/suppliers')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/suppliers');
    expect(res.status).toBe(401);
  });

  it('respects pagination params', async () => {
    const admin = await seedAdmin();
    for (let i = 0; i < 5; i++) {
      await seedSupplier({ name: `Supplier ${i}` });
    }
    const res = await request(app)
      .get('/api/suppliers?page=2&limit=2')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.page).toBe(2);
    expect(res.body.total).toBe(5);
  });

  it('filters suppliers by search term', async () => {
    const admin = await seedAdmin();
    await seedSupplier({ name: 'Alpha Traders' });
    await seedSupplier({ name: 'Beta Supplies' });
    const res = await request(app)
      .get('/api/suppliers?search=alpha')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].name).toBe('Alpha Traders');
  });
});

describe('POST /api/suppliers', () => {
  it('admin can create a supplier', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/suppliers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'New Supplier', phone: '01711000002' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('New Supplier');
  });

  it('rejects missing name', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/suppliers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ phone: '01711000003' });
    expect(res.status).toBe(400);
  });

  it('rejects duplicate supplier name', async () => {
    const admin = await seedAdmin();
    await seedSupplier({ name: 'Global Traders' });
    const res = await request(app)
      .post('/api/suppliers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Global Traders' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/suppliers/:id', () => {
  it('returns a single supplier', async () => {
    const admin = await seedAdmin();
    const supplier = await seedSupplier();
    const res = await request(app)
      .get(`/api/suppliers/${supplier._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Global Traders');
  });

  it('returns 404 for non-existent supplier', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/suppliers/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/suppliers/:id', () => {
  it('admin can update a supplier', async () => {
    const admin = await seedAdmin();
    const supplier = await seedSupplier();
    const res = await request(app)
      .put(`/api/suppliers/${supplier._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Updated Traders', phone: '01711000009' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Traders');
  });

  it('rejects missing name on update', async () => {
    const admin = await seedAdmin();
    const supplier = await seedSupplier();
    const res = await request(app)
      .put(`/api/suppliers/${supplier._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ phone: '01711000009' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for non-existent supplier', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/suppliers/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'X' });
    expect(res.status).toBe(404);
  });

  it('rejects updating to a name used by another supplier', async () => {
    const admin = await seedAdmin();
    await seedSupplier({ name: 'Existing Name' });
    const target = await seedSupplier({ name: 'Target Supplier' });
    const res = await request(app)
      .put(`/api/suppliers/${target._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Existing Name' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/suppliers/:id', () => {
  it('admin can delete a supplier', async () => {
    const admin = await seedAdmin();
    const supplier = await seedSupplier();
    const res = await request(app)
      .delete(`/api/suppliers/${supplier._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
  });

  it('returns 404 for non-existent supplier', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .delete('/api/suppliers/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});
