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

async function seedExpense(overrides = {}) {
  const Expense = require('../features/expenses/model/Expense');
  return Expense.create({
    title: 'Office Rent', category: 'Rent', amount: 1000,
    expenseDate: new Date(), note: '',
    ...overrides,
  });
}

describe('GET /api/sales/stats/summary', () => {
  it('returns aggregated summary for admin', async () => {
    const admin = await seedAdmin();
    await seedSale(admin);
    await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 130 });
    await seedSale(admin, { isReturned: true, paymentStatus: 'Returned' });

    const res = await request(app)
      .get('/api/sales/stats/summary')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.summary.totalSales).toBe(2);
    expect(Array.isArray(res.body.recentSales)).toBe(true);
    expect(Array.isArray(res.body.topProducts)).toBe(true);
  });

  it('filters by startDate and endDate', async () => {
    const admin = await seedAdmin();
    await seedSale(admin);
    const res = await request(app)
      .get('/api/sales/stats/summary?startDate=2020-01-01&endDate=2020-12-31')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.summary.totalSales).toBe(0);
  });

  it('returns default zeroed summary when no sales exist', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/sales/stats/summary')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.summary.totalSales).toBe(0);
    expect(res.body.summary.totalRevenue).toBe(0);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/sales/stats/summary');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/sales/stats/trend', () => {
  it('returns sales and expense trend for admin', async () => {
    const admin = await seedAdmin();
    await seedSale(admin);
    await seedExpense();

    const res = await request(app)
      .get('/api/sales/stats/trend')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.salesTrend)).toBe(true);
    expect(Array.isArray(res.body.expenseTrend)).toBe(true);
    expect(res.body.salesTrend.length).toBeGreaterThan(0);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/sales/stats/trend');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/sales/stats/reports', () => {
  it('returns combined sales/expense report with netProfit', async () => {
    const admin = await seedAdmin();
    await seedSale(admin);
    await seedExpense({ amount: 20 });

    const res = await request(app)
      .get('/api/sales/stats/reports')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.totalExpense).toBe(20);
    expect(res.body.netProfit).toBe(res.body.totalGrossProfit - 20);
    expect(Array.isArray(res.body.topProducts)).toBe(true);
  });

  it('filters report by date range', async () => {
    const admin = await seedAdmin();
    await seedSale(admin);
    const res = await request(app)
      .get('/api/sales/stats/reports?startDate=2020-01-01&endDate=2020-12-31')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.totalSalesCount).toBe(0);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/sales/stats/reports');
    expect(res.status).toBe(401);
  });
});
