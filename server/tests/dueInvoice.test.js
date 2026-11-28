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

async function seedSale(admin, overrides = {}) {
  const Sale = require('../features/sales/model/Sale');
  const fakeProductId = new mongoose.Types.ObjectId();
  return Sale.create({
    items: [{
      product: fakeProductId,
      productName: 'Rice',
      quantity: 2,
      unitPrice: 65,
      purchasePriceAtSale: 50,
      lineTotal: 130,
      lineProfit: 30,
    }],
    customerName:  'Walk-in Customer',
    itemCount:     1,
    totalQuantity: 2,
    grossProfit:   30,
    subtotalAmount: 130,
    totalAmount:   130,
    paidAmount:    130,
    dueAmount:     0,
    paymentMethod: 'Cash',
    paymentStatus: 'Paid',
    createdBy:     admin._id,
    createdByName: admin.name,
    ...overrides,
  });
}

describe('GET /api/sales (paymentStatus filter)', () => {
  it('filters sales by single paymentStatus', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, { paymentStatus: 'Paid' });
    await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });

    const res = await request(app)
      .get('/api/sales?paymentStatus=Due')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].paymentStatus).toBe('Due');
  });

  it('filters sales by multiple comma-separated paymentStatus', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, { paymentStatus: 'Paid' });
    await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });
    await seedSale(admin, { paymentStatus: 'Partial', paidAmount: 50, dueAmount: 80 });

    const res = await request(app)
      .get('/api/sales?paymentStatus=Due,Partial')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });
});

describe('GET /api/sales/:id', () => {
  it('returns a single sale', async () => {
    const admin = await seedAdmin();
    const sale = await seedSale(admin);
    const res = await request(app)
      .get(`/api/sales/${sale._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body._id).toBe(String(sale._id));
  });

  it('returns 404 for non-existent sale', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/sales/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/sales/due/list', () => {
  it('returns only Due and Partial sales', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, { paymentStatus: 'Paid' });
    await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });
    await seedSale(admin, { paymentStatus: 'Partial', paidAmount: 50, dueAmount: 80 });

    const res = await request(app)
      .get('/api/sales/due/list')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/sales/due/list');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/sales/:id/invoice', () => {
  it('returns invoice data for a sale', async () => {
    const admin = await seedAdmin();
    const sale = await seedSale(admin);
    const res = await request(app)
      .get(`/api/sales/${sale._id}/invoice`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body._id).toBe(String(sale._id));
  });

  it('returns 404 for non-existent sale', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/sales/000000000000000000000000/invoice')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });

  it('returns 400 for invalid sale id format', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/sales/not-a-valid-id/invoice')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(400);
  });
});

describe('PATCH /api/sales/:id/collect', () => {
  it('collects partial due payment successfully', async () => {
    const admin = await seedAdmin();
    const sale = await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });

    const res = await request(app)
      .patch(`/api/sales/${sale._id}/collect`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ amount: 50 });

    expect(res.status).toBe(200);
    expect(res.body.paidAmount).toBe(50);
    expect(res.body.dueAmount).toBe(80);
    expect(res.body.paymentStatus).toBe('Partial');
  });

  it('collecting full due amount marks sale as Paid', async () => {
    const admin = await seedAdmin();
    const sale = await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });

    const res = await request(app)
      .patch(`/api/sales/${sale._id}/collect`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ amount: 130 });

    expect(res.status).toBe(200);
    expect(res.body.dueAmount).toBe(0);
    expect(res.body.paymentStatus).toBe('Paid');
  });

  it('rejects amount greater than due amount', async () => {
    const admin = await seedAdmin();
    const sale = await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });

    const res = await request(app)
      .patch(`/api/sales/${sale._id}/collect`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ amount: 200 });

    expect(res.status).toBe(400);
  });

  it('rejects collection on a sale with no due amount', async () => {
    const admin = await seedAdmin();
    const sale = await seedSale(admin, { paymentStatus: 'Paid', paidAmount: 130, dueAmount: 0 });

    const res = await request(app)
      .patch(`/api/sales/${sale._id}/collect`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ amount: 10 });

    expect(res.status).toBe(400);
  });

  it('rejects zero or negative amount via validator', async () => {
    const admin = await seedAdmin();
    const sale = await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });

    const res = await request(app)
      .patch(`/api/sales/${sale._id}/collect`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ amount: 0 });

    expect(res.status).toBe(400);
  });

  it('returns 404 for non-existent sale', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .patch('/api/sales/000000000000000000000000/collect')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ amount: 10 });

    expect(res.status).toBe(404);
  });
});

describe('GET /api/sales/due/report', () => {
  it('groups due sales by customer and computes summary totals', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, {
      customerId: 'CUS-001', customerName: 'Karim', customerPhone: '01711111111',
      paymentStatus: 'Due', paidAmount: 0, dueAmount: 130,
    });
    await seedSale(admin, {
      customerId: 'CUS-001', customerName: 'Karim', customerPhone: '01711111111',
      paymentStatus: 'Partial', paidAmount: 50, dueAmount: 80, totalAmount: 130,
    });
    await seedSale(admin, {
      customerId: 'CUS-002', customerName: 'Rahim', customerPhone: '01722222222',
      paymentStatus: 'Due', paidAmount: 0, dueAmount: 200, totalAmount: 200,
    });
    // Fully paid — should not appear in the due report at all.
    await seedSale(admin, { paymentStatus: 'Paid', paidAmount: 130, dueAmount: 0 });

    const res = await request(app)
      .get('/api/sales/due/report')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.customers.length).toBe(2);
    const karim = res.body.customers.find(c => c.customerId === 'CUS-001');
    expect(karim.totalDue).toBe(210);
    expect(karim.totalSalesCount).toBe(2);
    expect(res.body.summary.totalDueCustomers).toBe(2);
    expect(res.body.summary.totalDueAmount).toBe(410);
  });

  it('excludes returned sales from due totals', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, {
      customerId: 'CUS-003', customerName: 'Jamal',
      paymentStatus: 'Returned', isReturned: true, dueAmount: 500, paidAmount: 0, totalAmount: 500,
    });

    const res = await request(app)
      .get('/api/sales/due/report')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.customers.length).toBe(0);
  });

  it('filters by search term across customerId/name/phone', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, { customerId: 'CUS-010', customerName: 'Nasrin', customerPhone: '01799999999', paymentStatus: 'Due', dueAmount: 90, paidAmount: 0, totalAmount: 90 });
    await seedSale(admin, { customerId: 'CUS-011', customerName: 'Other', customerPhone: '01788888888', paymentStatus: 'Due', dueAmount: 50, paidAmount: 0, totalAmount: 50 });

    const res = await request(app)
      .get('/api/sales/due/report?search=Nasrin')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.customers.length).toBe(1);
    expect(res.body.customers[0].customerName).toBe('Nasrin');
  });

  it('filterType=today only includes sales created today', async () => {
    const admin = await seedAdmin();
    const Sale = require('../features/sales/model/Sale');

    const oldSale = await seedSale(admin, { paymentStatus: 'Due', dueAmount: 60, paidAmount: 0, totalAmount: 60 });
    await Sale.findByIdAndUpdate(oldSale._id, { createdAt: new Date('2020-01-01') }, { strict: false, timestamps: false });

    await seedSale(admin, { paymentStatus: 'Due', dueAmount: 40, paidAmount: 0, totalAmount: 40 });

    const res = await request(app)
      .get('/api/sales/due/report?filterType=today')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.customers.length).toBe(1);
    expect(res.body.summary.totalDueAmount).toBe(40);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/sales/due/report');
    expect(res.status).toBe(401);
  });
});
