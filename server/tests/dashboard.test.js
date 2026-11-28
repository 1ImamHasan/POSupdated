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
  jest.useRealTimers();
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

async function seedProduct(overrides = {}) {
  const Product = require('../features/products/model/Product');
  return Product.create({
    name: 'Rice', category: 'Grocery', purchasePrice: 50,
    salePrice: 65, stock: 100, unit: 'kg',
    ...overrides,
  });
}

async function seedExpense(overrides = {}) {
  const Expense = require('../features/expenses/model/Expense');
  return Expense.create({
    title: 'Rent', category: 'Rent', amount: 500,
    expenseDate: new Date(),
    ...overrides,
  });
}

describe('GET /api/dashboard', () => {
  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(401);
  });

  it('returns a zeroed-out structure on a fresh database', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.overall.totalSales).toBe(0);
    expect(res.body.overall.totalSalesCount).toBe(0);
    expect(res.body.overall.totalGrossProfit).toBe(0);
    expect(res.body.overall.netProfit).toBe(0);
    expect(res.body.recentSales).toEqual([]);
    expect(res.body.lowStockProducts).toEqual([]);
    expect(res.body.chart.month.length).toBe(30);
  });

  it('computes overall totals from non-returned sales only', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, { paymentStatus: 'Paid', paidAmount: 130, dueAmount: 0, totalAmount: 130, grossProfit: 30 });
    await seedSale(admin, { paymentStatus: 'Due', paidAmount: 0, dueAmount: 200, totalAmount: 200, grossProfit: 40 });
    // Returned sale must be excluded from every total below — this is the exact
    // rule established during the Dashboard audit (matches Reports behavior).
    await seedSale(admin, { paymentStatus: 'Returned', isReturned: true, paidAmount: 0, dueAmount: 0, totalAmount: 999, grossProfit: 999 });

    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.overall.totalSales).toBe(330);
    expect(res.body.overall.totalSalesCount).toBe(2);
    expect(res.body.overall.totalDue).toBe(200);
    expect(res.body.overall.totalGrossProfit).toBe(70);
    expect(res.body.overall.paidSalesCount).toBe(1);
    expect(res.body.overall.dueSalesCount).toBe(1);
  });

  it('computes netProfit as grossProfit minus total expenses', async () => {
    const admin = await seedAdmin();
    await seedSale(admin, { grossProfit: 100, totalAmount: 300, paidAmount: 300, dueAmount: 0, paymentStatus: 'Paid' });
    await seedExpense({ amount: 40 });

    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.body.overall.totalGrossProfit).toBe(100);
    expect(res.body.overall.totalExpense).toBe(40);
    expect(res.body.overall.netProfit).toBe(60);
  });

  it('computes low stock count using the configured threshold, not the hardcoded default', async () => {
    const admin = await seedAdmin();
    const Setting = require('../features/settings/model/Setting');
    await Setting.create({ lowStockThreshold: 10 });
    await seedProduct({ name: 'A', barcode: 'DASH-A', stock: 5 });   // low
    await seedProduct({ name: 'B', barcode: 'DASH-B', stock: 10 });  // low (boundary, <=)
    await seedProduct({ name: 'C', barcode: 'DASH-C', stock: 50 });  // healthy

    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.body.overall.lowStock).toBe(2);
    expect(res.body.overall.lowStockThreshold).toBe(10);
    expect(res.body.lowStockProducts.length).toBe(2);
  });

  it('returns at most 5 recent sales', async () => {
    const admin = await seedAdmin();
    for (let i = 0; i < 7; i++) {
      await seedSale(admin, { customerName: `Customer ${i}` });
    }

    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.body.recentSales.length).toBe(5);
  });

  it("today's chart bucket reflects sales created today", async () => {
    // Fixed to noon Dhaka time (well clear of the local-midnight boundary) so
    // this test is deterministic regardless of when it actually runs.
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'nextTick'] }).setSystemTime(new Date('2026-01-15T12:00:00+06:00'));
    try {
      const admin = await seedAdmin();
      await seedSale(admin, { totalAmount: 150, paidAmount: 150, dueAmount: 0, paymentStatus: 'Paid' });

      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${makeToken(admin)}`);

      expect(res.status).toBe(200);
      expect(res.body.today.revenue).toBe(150);
      expect(res.body.today.salesCount).toBe(1);
    } finally {
      jest.useRealTimers();
    }
  });
});
