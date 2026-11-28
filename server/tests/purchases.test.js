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
  const User     = require('../features/users/model/User');
  const Product  = require('../features/products/model/Product');
  const Supplier = require('../features/suppliers/model/Supplier');

  const admin = await User.create({
    name: 'Admin', email: 'admin@test.com',
    password: 'password123', role: 'admin',
  });
  const product = await Product.create({
    name: 'Widget', category: 'General',
    purchasePrice: 50, salePrice: 100,
    stock: 5, unit: 'pcs',
  });
  const supplier = await Supplier.create({
    name: 'ABC Supplier', phone: '01700000000',
  });
  return { admin, product, supplier, token: makeToken(admin) };
}

describe('POST /api/purchases — create purchase', () => {

  it('creates a purchase and increases stock', async () => {
    const { product, supplier, token } = await seed();
    const Product = require('../features/products/model/Product');

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        supplier:     supplier._id.toString(),
        supplierName: supplier.name,
        items: [{
          product:       product._id.toString(),
          quantity:      10,
          purchasePrice: 45,
        }],
      });

    expect(res.status).toBe(201);
    expect(res.body.supplierName).toBe('ABC Supplier');
    expect(res.body.totalAmount).toBe(450);

    const updated = await Product.findById(product._id);
    expect(updated.stock).toBe(15);
    expect(updated.purchasePrice).toBe(45);
  });

  it('rejects when items array is empty', async () => {
    const { token } = await seed();

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [] });

    expect(res.status).toBe(400);
  });

  it('rejects duplicate products in same purchase', async () => {
    const { product, token } = await seed();

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [
          { product: product._id.toString(), quantity: 2, purchasePrice: 50 },
          { product: product._id.toString(), quantity: 3, purchasePrice: 50 },
        ],
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/duplicate/i);
  });

  it('rejects invalid product id', async () => {
    const { token } = await seed();
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: fakeId.toString(), quantity: 5, purchasePrice: 40 }],
      });

    expect(res.status).toBe(404);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app)
      .post('/api/purchases')
      .send({ items: [] });

    expect(res.status).toBe(401);
  });
});

describe('POST /api/purchases — pricingAlerts (Pricing Safety Assistant)', () => {

  it('returns a warning alert when latest cost exceeds current sale price', async () => {
    const { product, token } = await seed(); // salePrice: 100

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 5, purchasePrice: 150 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.pricingAlerts).toHaveLength(1);
    expect(res.body.pricingAlerts[0]).toMatchObject({
      type: 'warning',
      reason: 'cost_increased',
      product: product._id.toString(),
      status: 'loss',
    });
  });

  it('returns an info alert when latest cost drops below current sale price', async () => {
    const { product, token } = await seed(); // salePrice: 100

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 5, purchasePrice: 80 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.pricingAlerts).toHaveLength(1);
    expect(res.body.pricingAlerts[0]).toMatchObject({
      type: 'info',
      reason: 'cost_decreased',
      product: product._id.toString(),
    });
  });

  it('returns no alert when latest cost equals current sale price', async () => {
    const { product, token } = await seed(); // salePrice: 100

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 5, purchasePrice: 100 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.pricingAlerts).toHaveLength(0);
  });

  it('returns one alert per affected product in a multi-item purchase', async () => {
    const { product, token } = await seed(); // product A, salePrice: 100
    const Product = require('../features/products/model/Product');
    const productB = await Product.create({
      name: 'Gadget', category: 'General',
      purchasePrice: 30, salePrice: 60,
      stock: 2, unit: 'pcs', barcode: 'GADGET001',
    });

    const res = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [
          { product: product._id.toString(),  quantity: 5, purchasePrice: 150 }, // cost > salePrice(100) -> warning
          { product: productB._id.toString(), quantity: 5, purchasePrice: 40 },  // cost < salePrice(60)  -> info
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.pricingAlerts).toHaveLength(2);

    const alertA = res.body.pricingAlerts.find(a => a.product === product._id.toString());
    const alertB = res.body.pricingAlerts.find(a => a.product === productB._id.toString());
    expect(alertA.type).toBe('warning');
    expect(alertB.type).toBe('info');
  });

  it('does not persist pricingAlerts to the database', async () => {
    const { product, token } = await seed();

    const create = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 5, purchasePrice: 150 }],
      });
    expect(create.body.pricingAlerts).toHaveLength(1); // present on create response

    const fetched = await request(app)
      .get(`/api/purchases/${create.body._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(fetched.status).toBe(200);
    expect(fetched.body.pricingAlerts).toBeUndefined(); // not stored, not returned on GET
  });
});

describe('DELETE /api/purchases/:id', () => {

  it('deletes purchase and restores stock', async () => {
    const { product, token } = await seed();
    const Product = require('../features/products/model/Product');

    const create = await request(app)
      .post('/api/purchases')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 10, purchasePrice: 50 }],
      });
    expect(create.status).toBe(201);

    const res = await request(app)
      .delete(`/api/purchases/${create.body._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);

    const updated = await Product.findById(product._id);
    expect(updated.stock).toBe(5);
  });

  it('returns 404 for non-existent purchase', async () => {
    const { token } = await seed();
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .delete(`/api/purchases/${fakeId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});

describe('GET /api/purchases (stats)', () => {
  it('computes totalSpent from the full purchase history, independent of pagination', async () => {
    const { product, supplier, token } = await seed();

    await request(app).post('/api/purchases').set('Authorization', `Bearer ${token}`).send({
      supplier: supplier._id.toString(), supplierName: supplier.name,
      items: [{ product: product._id.toString(), quantity: 5, purchasePrice: 40 }],
    });
    await request(app).post('/api/purchases').set('Authorization', `Bearer ${token}`).send({
      supplier: supplier._id.toString(), supplierName: supplier.name,
      items: [{ product: product._id.toString(), quantity: 3, purchasePrice: 45 }],
    });

    const res = await request(app)
      .get('/api/purchases?page=1&limit=1')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.stats.totalPurchases).toBe(2);
    expect(res.body.stats.totalSpent).toBe(335);
  });
});
