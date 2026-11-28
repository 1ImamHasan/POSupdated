process.env.JWT_ACCESS_SECRET  = 'test_access_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.NODE_ENV = 'test';

const request  = require('supertest');
const jwt      = require('jsonwebtoken');
const mongoose = require('mongoose');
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

async function seedCustomer(overrides = {}) {
  const Customer = require('../features/customers/model/Customer');
  return Customer.create({
    customerId: 'CUS-001', name: 'Rahim', phone: '01711000001', address: 'Dhaka',
    ...overrides,
  });
}

describe('GET /api/customers', () => {
  it('returns customer list for admin', async () => {
    const admin = await seedAdmin();
    await seedCustomer();
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('POST /api/customers', () => {
  it('admin can create a customer', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Karim', phone: '01711000002', address: 'Chittagong' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Karim');
  });

  it('rejects duplicate phone number', async () => {
    const admin = await seedAdmin();
    await seedCustomer({ phone: '01711000001' });
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Duplicate', phone: '01711000001', address: 'Dhaka' });
    expect(res.status).toBe(400);
  });

  it('rejects missing required fields', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'NoPhone' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/customers/:id', () => {
  it('admin can update a customer', async () => {
    const admin = await seedAdmin();
    const customer = await seedCustomer();
    const res = await request(app)
      .put(`/api/customers/${customer._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Updated Rahim', phone: '01711000001', address: 'Sylhet' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Rahim');
  });
});

describe('DELETE /api/customers/:id', () => {
  it('admin can delete a customer', async () => {
    const admin = await seedAdmin();
    const customer = await seedCustomer();
    const res = await request(app)
      .delete(`/api/customers/${customer._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
  });

  it('returns 404 for non-existent customer', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .delete('/api/customers/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/customers (error branches)', () => {
  it('rejects duplicate customerId derived from differently formatted phone', async () => {
    const admin = await seedAdmin();
    // Seed the "existing" customer via the real API so customerId is generated
    // the same way generateCustomerId() would (digits-only, first 11 chars).
    await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'First', phone: '01711000009', address: 'Dhaka' });

    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Formatted Phone', phone: '01711-000009', address: 'Dhaka' });
    expect(res.status).toBe(409);
  });

  it('rejects name longer than 100 characters', async () => {
    const admin = await seedAdmin();
    const longName = 'A'.repeat(101);
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: longName, phone: '01711000010', address: 'Dhaka' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/customers/:id (error branches)', () => {
  it('returns 404 for non-existent customer', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/customers/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'X', phone: '01711000011', address: 'Dhaka' });
    expect(res.status).toBe(404);
  });

  it('rejects updating to a phone number already used by another customer', async () => {
    const admin = await seedAdmin();
    await seedCustomer({ customerId: 'CUS-002', phone: '01711000012', name: 'Other' });
    const target = await seedCustomer({ customerId: 'CUS-003', phone: '01711000013', name: 'Target' });
    const res = await request(app)
      .put(`/api/customers/${target._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Target', phone: '01711000012', address: 'Dhaka' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/customers (pagination)', () => {
  it('respects page and limit query params', async () => {
    const admin = await seedAdmin();
    for (let i = 0; i < 5; i++) {
      await seedCustomer({ customerId: `CUS-P${i}`, phone: `0171100${1000 + i}` });
    }
    const res = await request(app)
      .get('/api/customers?page=2&limit=2')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.page).toBe(2);
    expect(res.body.limit).toBe(2);
    expect(res.body.total).toBe(5);
  });
});

describe('GET /api/customers/:id', () => {
  it('finds customer by MongoDB ObjectId and includes sales', async () => {
    const admin = await seedAdmin();
    const customer = await seedCustomer();
    const res = await request(app)
      .get(`/api/customers/${customer._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.customer.name).toBe('Rahim');
    expect(Array.isArray(res.body.sales)).toBe(true);
  });

  it('finds customer by human-readable customerId string', async () => {
    const admin = await seedAdmin();
    await seedCustomer({ customerId: 'CUS-LOOKUP', phone: '01711009999' });
    const res = await request(app)
      .get('/api/customers/CUS-LOOKUP')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.customer.customerId).toBe('CUS-LOOKUP');
  });

  it('returns 404 when customerId string does not match any customer', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/customers/CUS-NOTFOUND')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/customers (stats)', () => {
  it('computes stats from the full customer base, independent of pagination', async () => {
    const admin = await seedAdmin();
    const Sale = require('../features/sales/model/Sale');

    const c1 = await seedCustomer({ customerId: 'CUS-101', phone: '01711000101', name: 'Due Customer' });
    await seedCustomer({ customerId: 'CUS-102', phone: '01711000102', name: 'Clear Customer' });

    await Sale.create({
      items: [{ product: new mongoose.Types.ObjectId(), productName: 'X', quantity: 1, unitPrice: 100, purchasePriceAtSale: 60, lineTotal: 100, lineProfit: 40 }],
      customer: c1._id, customerId: c1.customerId, customerName: c1.name,
      totalAmount: 100, paidAmount: 40, dueAmount: 60,
      paymentMethod: 'Cash', paymentStatus: 'Partial',
      createdBy: admin._id,
    });

    const res = await request(app)
      .get('/api/customers?page=1&limit=1')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.stats.totalCustomers).toBe(2);
    expect(res.body.stats.customersWithDue).toBe(1);
    expect(res.body.stats.totalDueAmount).toBe(60);
    expect(res.body.stats.totalSalesAmount).toBe(100);
  });

  it('filter=due returns only customers with an outstanding balance', async () => {
    const admin = await seedAdmin();
    const Sale = require('../features/sales/model/Sale');

    const c1 = await seedCustomer({ customerId: 'CUS-201', phone: '01711000201', name: 'HasDue' });
    await seedCustomer({ customerId: 'CUS-202', phone: '01711000202', name: 'NoDue' });

    await Sale.create({
      items: [{ product: new mongoose.Types.ObjectId(), productName: 'X', quantity: 1, unitPrice: 100, purchasePriceAtSale: 60, lineTotal: 100, lineProfit: 40 }],
      customer: c1._id, customerId: c1.customerId, customerName: c1.name,
      totalAmount: 100, paidAmount: 0, dueAmount: 100,
      paymentMethod: 'Cash', paymentStatus: 'Due',
      createdBy: admin._id,
    });

    const res = await request(app)
      .get('/api/customers?filter=due')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].customerId).toBe('CUS-201');
  });

  it("excludes returned sales from a customer's due/sales totals", async () => {
    const admin = await seedAdmin();
    const Sale = require('../features/sales/model/Sale');

    const c1 = await seedCustomer({ customerId: 'CUS-301', phone: '01711000301', name: 'ReturnedBuyer' });

    await Sale.create({
      items: [{ product: new mongoose.Types.ObjectId(), productName: 'X', quantity: 1, unitPrice: 500, purchasePriceAtSale: 300, lineTotal: 500, lineProfit: 200 }],
      customer: c1._id, customerId: c1.customerId, customerName: c1.name,
      totalAmount: 500, paidAmount: 0, dueAmount: 500,
      paymentMethod: 'Cash', paymentStatus: 'Returned', isReturned: true,
      createdBy: admin._id,
    });

    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    const found = res.body.data.find(c => c.customerId === 'CUS-301');
    expect(found.totalDue).toBe(0);
    expect(found.totalSales).toBe(0);
    expect(found.invoiceCount).toBe(0);
  });
});
