process.env.JWT_ACCESS_SECRET  = 'test_access_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const jwt     = require('jsonwebtoken');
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
afterAll(async () => { await disconnectTestDB(); });
afterEach(async () => { await clearCollections(); });

async function seedAdmin() {
  const User = require('../features/users/model/User');
  return User.create({ name: 'Admin', email: `admin_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`, password: 'pass1234', role: 'admin', isActive: true });
}

describe('GET /api/search', () => {
  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/search?q=rice');
    expect(res.status).toBe(401);
  });

  it('returns empty arrays for query shorter than 2 chars', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/search?q=r')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.products).toEqual([]);
    expect(res.body.customers).toEqual([]);
    expect(res.body.sales).toEqual([]);
  });

  it('returns empty arrays when no matches found', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/search?q=xyznotfound')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.products).toEqual([]);
    expect(res.body.customers).toEqual([]);
  });

  it('returns matching products for admin', async () => {
    const admin = await seedAdmin();
    const Product = require('../features/products/model/Product');
    await Product.create({ name: 'Basmati Rice', category: 'Grocery', purchasePrice: 50, salePrice: 65, stock: 100, unit: 'kg', barcode: 'BAR001' });
    const res = await request(app)
      .get('/api/search?q=basmati')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
    expect(res.body.products[0].name).toBe('Basmati Rice');
  });

  it('returns matching customers for admin', async () => {
    const admin = await seedAdmin();
    const Customer = require('../features/customers/model/Customer');
    await Customer.create({ customerId: 'CUS-001', name: 'Rahim Khan', phone: '01711000001', address: 'Dhaka' });
    const res = await request(app)
      .get('/api/search?q=rahim')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.customers.length).toBeGreaterThan(0);
    expect(res.body.customers[0].name).toBe('Rahim Khan');
  });

  it('cashier cannot see sales in search results', async () => {
    const User = require('../features/users/model/User');
    const cashier = await User.create({ name: 'Cashier', email: 'cashier@test.com', password: 'pass1234', role: 'cashier', isActive: true });
    const res = await request(app)
      .get('/api/search?q=rahim')
      .set('Authorization', `Bearer ${makeToken(cashier)}`);
    expect(res.status).toBe(200);
    expect(res.body.sales).toEqual([]);
  });

  it('search is case-insensitive', async () => {
    const admin = await seedAdmin();
    const Product = require('../features/products/model/Product');
    await Product.create({ name: 'Sugar', category: 'Grocery', purchasePrice: 40, salePrice: 55, stock: 50, unit: 'kg', barcode: 'BAR002' });
    const res = await request(app)
      .get('/api/search?q=SUGAR')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
  });
});

describe('GET /api/search (additional branches)', () => {
  it('returns matching sales for admin by customer name', async () => {
    const admin = await seedAdmin();
    const Sale = require('../features/sales/model/Sale');
    const mongoose = require('mongoose');
    await Sale.create({
      items: [{
        product: new mongoose.Types.ObjectId(),
        productName: 'Rice',
        quantity: 1,
        unitPrice: 65,
        purchasePriceAtSale: 50,
        lineTotal: 65,
        lineProfit: 15,
      }],
      customerName:  'Karim Uddin',
      itemCount:     1,
      totalQuantity: 1,
      grossProfit:   15,
      subtotalAmount: 65,
      totalAmount:   65,
      paidAmount:    65,
      dueAmount:     0,
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
      createdBy:     admin._id,
      createdByName: admin.name,
    });

    const res = await request(app)
      .get('/api/search?q=karim')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.sales.length).toBeGreaterThan(0);
    expect(res.body.sales[0].customerName).toBe('Karim Uddin');
  });

  it('handles query containing special regex characters without crashing', async () => {
    const admin = await seedAdmin();
    const Product = require('../features/products/model/Product');
    await Product.create({ name: 'Rice (Premium)', category: 'Grocery', purchasePrice: 50, salePrice: 65, stock: 100, unit: 'kg', barcode: 'BAR003' });

    const res = await request(app)
      .get('/api/search?q=' + encodeURIComponent('(Premium)'))
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
  });

  it('handles missing query parameter gracefully', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/search')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.products).toEqual([]);
    expect(res.body.customers).toEqual([]);
    expect(res.body.sales).toEqual([]);
  });
});
