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
    { id: user._id, role: user.role },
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

async function seed() {
  const User    = require('../features/users/model/User');
  const Product = require('../features/products/model/Product');

  const admin = await User.create({
    name: 'Admin', email: 'admin@test.com',
    password: 'password123', role: 'admin',
  });
  const product = await Product.create({
    name: 'Widget', category: 'General',
    purchasePrice: 50, salePrice: 100,
    stock: 10, unit: 'pcs',
  });
  return { admin, product, token: makeToken(admin) };
}

describe('POST /api/sales — create sale', () => {
  it('creates a sale and deducts stock', async () => {
    const { product, token } = await seed();
    const Product = require('../features/products/model/Product');

    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 3 }],
        paidAmount: 300,
        paymentMethod: 'Cash',
      });

    expect(res.status).toBe(201);
    expect(res.body.totalAmount).toBe(300);
    expect(res.body.paymentStatus).toBe('Paid');
    expect(res.body.dueAmount).toBe(0);

    const updated = await Product.findById(product._id);
    expect(updated.stock).toBe(7);
  });

  it('marks sale as Partial when underpaid', async () => {
    const { product, token } = await seed();

    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 1 }],
        paidAmount: 40,
        paymentMethod: 'Cash',
      });

    expect(res.status).toBe(201);
    expect(res.body.paymentStatus).toBe('Partial');
    expect(res.body.dueAmount).toBe(60);
  });

  it('rejects when stock is insufficient', async () => {
    const { product, token } = await seed();

    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 99 }],
        paidAmount: 0,
        paymentMethod: 'Cash',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/stock/i);
  });

  it('rejects with no items', async () => {
    const { token } = await seed();

    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [], paidAmount: 0, paymentMethod: 'Cash' });

    expect(res.status).toBe(400);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).post('/api/sales').send({});
    expect(res.status).toBe(401);
  });
});

describe('GET /api/sales — summary reflects full filtered dataset, not just current page', () => {
  it('summary totals include all matching sales even when data is paginated', async () => {
    const { product, token } = await seed();

    // Sale 1: total 100, paid 100, due 0
    await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 1 }],
        paidAmount: 100,
        paymentMethod: 'Cash',
      });

    // Sale 2: total 200, paid 100, due 100
    await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 2 }],
        paidAmount: 100,
        paymentMethod: 'Cash',
      });

    // Sale 3: total 100, paid 0, due 100
    await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 1 }],
        paidAmount: 0,
        paymentMethod: 'Cash',
      });

    // Fetch with limit=1 so the returned page only has 1 of the 3 sales —
    // the bug was that summary totals were derived from this paginated
    // page instead of the full filtered dataset.
    const res = await request(app)
      .get('/api/sales?limit=1&page=1')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.total).toBe(3);
    expect(res.body.summary.totalSalesAmount).toBe(400);
    expect(res.body.summary.totalPaidAmount).toBe(200);
    expect(res.body.summary.totalDueAmount).toBe(200);
  });
});

describe('PATCH /api/sales/:id/collect', () => {
  it('collects due and marks Paid when fully settled', async () => {
    const { product, token } = await seed();

    const saleRes = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 1 }],
        paidAmount: 50,
        paymentMethod: 'Cash',
      });
    expect(saleRes.status).toBe(201);

    const collectRes = await request(app)
      .patch(`/api/sales/${saleRes.body._id}/collect`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 50 });

    expect(collectRes.status).toBe(200);
    expect(collectRes.body.paymentStatus).toBe('Paid');
    expect(collectRes.body.dueAmount).toBe(0);
    expect(collectRes.body.paidAmount).toBe(100);
  });

  it('rejects amount of 0', async () => {
    const { product, token } = await seed();

    const saleRes = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 1 }],
        paidAmount: 0,
        paymentMethod: 'Cash',
      });

    const collectRes = await request(app)
      .patch(`/api/sales/${saleRes.body._id}/collect`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 0 });

    expect(collectRes.status).toBe(400);
  });

  it('returns 404 for invalid sale id', async () => {
    const { token } = await seed();
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .patch(`/api/sales/${fakeId}/collect`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 100 });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/sales/:id', () => {
  it('deletes sale and restores stock', async () => {
    const { product, token } = await seed();
    const Product = require('../features/products/model/Product');

    const saleRes = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 4 }],
        paidAmount: 400,
        paymentMethod: 'Cash',
      });
    expect(saleRes.status).toBe(201);
    expect((await Product.findById(product._id)).stock).toBe(6);

    const delRes = await request(app)
      .delete(`/api/sales/${saleRes.body._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(delRes.status).toBe(200);
    expect((await Product.findById(product._id)).stock).toBe(10);
  });

  it('returns 404 for non-existent sale', async () => {
    const { token } = await seed();
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .delete(`/api/sales/${fakeId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});

describe('PUT /api/sales/:id — diff-based update preserves untouched lots', () => {
  it('does not touch lot for unchanged item, only rebuilds changed ones', async () => {
    const { product, token } = await seed();
    const Product     = require('../features/products/model/Product');
    const PurchaseLot = require('../features/purchases/model/PurchaseLot');

    // দ্বিতীয় product তৈরি — একটাকে অপরিবর্তিত রাখব, আরেকটা বদলাবো
    const product2 = await Product.create({
      name: 'Gadget', category: 'General',
      purchasePrice: 30, salePrice: 60,
      stock: 10, unit: 'pcs',
      barcode: 'TESTBARCODE002',
    });

    const saleRes = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [
          { product: product._id.toString(),  quantity: 2 },
          { product: product2._id.toString(), quantity: 3 },
        ],
        paidAmount: 380,
        paymentMethod: 'Cash',
      });
    expect(saleRes.status).toBe(201);

    const originalItem1 = saleRes.body.items.find(i => i.product === product._id.toString());
    const originalLotIds = (originalItem1.lotBreakdown || []).map(l => l.lot).filter(Boolean);

    // এখন update — product (item ১) quantity অপরিবর্তিত (2), product2 (item ২) quantity বদলে 5
    const updateRes = await request(app)
      .put(`/api/sales/${saleRes.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [
          { product: product._id.toString(),  quantity: 2 }, // unchanged
          { product: product2._id.toString(), quantity: 5 }, // changed
        ],
        paidAmount: 380,
        paymentMethod: 'Cash',
      });

    expect(updateRes.status).toBe(200);

    const updatedItem1 = updateRes.body.items.find(i => i.product === product._id.toString());
    const updatedLotIds = (updatedItem1.lotBreakdown || []).map(l => l.lot).filter(Boolean);

    // অপরিবর্তিত item এর lot id গুলো হুবহু একই থাকা উচিত (নতুন consume হয়নি)
    expect(updatedLotIds.sort()).toEqual(originalLotIds.sort());

    // stock সঠিকভাবে হিসাব হয়েছে কিনা: product অপরিবর্তিত (stock একই), product2 আরও ২ বেশি কাটা হয়েছে
    const finalProduct1 = await Product.findById(product._id);
    const finalProduct2 = await Product.findById(product2._id);
    expect(finalProduct1.stock).toBe(8);  // 10 - 2, অপরিবর্তিত
    expect(finalProduct2.stock).toBe(5);  // 10 - 5 (নতুন quantity)
  });
});

describe('POST /api/sales — server ignores client-supplied financial values', () => {
  it('recomputes totalAmount/unitPrice/lineTotal from DB regardless of spoofed values in request', async () => {
    const { product, token } = await seed();

    // client পাঠাচ্ছে spoofed unitPrice, lineTotal, totalAmount, grossProfit —
    // এগুলো server-এর normalizeItems() শুধু product+quantity রাখে, বাকি সব ignore হওয়া উচিত
    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{
          product: product._id.toString(),
          quantity: 2,
          unitPrice: 1,        // spoofed — আসল salePrice 100
          lineTotal: 2,        // spoofed
          lineProfit: 999999,  // spoofed
        }],
        paidAmount: 200,
        paymentMethod: 'Cash',
        totalAmount: 2,        // spoofed — client claims total is 2 taka
        grossProfit: 999999,   // spoofed
      });

    expect(res.status).toBe(201);
    // সঠিক দাম DB থেকে আসা salePrice(100) × quantity(2) = 200, spoofed মান না
    expect(res.body.items[0].unitPrice).toBe(100);
    expect(res.body.items[0].lineTotal).toBe(200);
    expect(res.body.totalAmount).toBe(200);
    expect(res.body.paymentStatus).toBe('Paid');
    expect(res.body.dueAmount).toBe(0);
  });

  it('recomputes discountAmount from server-side calcDiscount, ignoring any client-sent discountAmount', async () => {
    const { product, token } = await seed();

    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 1 }],
        paidAmount: 50,
        paymentMethod: 'Cash',
        discountType: 'percentage',
        discountValue: 10,       // real request: 10% off 100 = 10
        discountAmount: 99999,   // spoofed — should be fully ignored
      });

    expect(res.status).toBe(201);
    // salePrice 100, 10% discount => totalAmount 90, not influenced by spoofed discountAmount
    expect(res.body.discountAmount).toBe(10);
    expect(res.body.totalAmount).toBe(90);
  });
});
