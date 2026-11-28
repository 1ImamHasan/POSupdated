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
    stock: 20, unit: 'pcs',
  });
  return { admin, product, token: makeToken(admin) };
}

async function createSale(app, token, productId, quantity, paidAmount) {
  return request(app)
    .post('/api/sales')
    .set('Authorization', `Bearer ${token}`)
    .send({
      items: [{ product: productId, quantity }],
      paidAmount,
      paymentMethod: 'Cash',
    });
}

describe('POST /api/returns/:saleId — create return', () => {

  it('full return: restores stock and marks sale Returned', async () => {
    const { product, token } = await seed();
    const Product = require('../features/products/model/Product');
    const Sale    = require('../features/sales/model/Sale');

    const sale = await createSale(app, token, product._id.toString(), 5, 500);
    expect(sale.status).toBe(201);

    const res = await request(app)
      .post(`/api/returns/${sale.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnType: 'full',
        items: [{ product: product._id.toString(), quantity: 5 }],
        reason: 'Defective',
      });

    expect(res.status).toBe(201);
    expect(res.body.returnType).toBe('full');
    expect(res.body.returnAmount).toBe(500);

    const updatedSale = await Sale.findById(sale.body._id);
    expect(updatedSale.isReturned).toBe(true);
    expect(updatedSale.paymentStatus).toBe('Returned');

    const updatedProduct = await Product.findById(product._id);
    expect(updatedProduct.stock).toBe(20);
  });

  it('partial return: restores stock partially and adjusts amounts', async () => {
    const { product, token } = await seed();
    const Product = require('../features/products/model/Product');
    const Sale    = require('../features/sales/model/Sale');

    const sale = await createSale(app, token, product._id.toString(), 4, 400);
    expect(sale.status).toBe(201);

    const res = await request(app)
      .post(`/api/returns/${sale.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnType: 'partial',
        items: [{ product: product._id.toString(), quantity: 2 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.returnAmount).toBe(200);

    const updatedProduct = await Product.findById(product._id);
    expect(updatedProduct.stock).toBe(18);

    const updatedSale = await Sale.findById(sale.body._id);
    expect(updatedSale.paymentStatus).not.toBe('Returned');
    expect(updatedSale.totalAmount).toBe(200);
  });

  it('rejects return quantity exceeding sold quantity', async () => {
    const { product, token } = await seed();

    const sale = await createSale(app, token, product._id.toString(), 3, 300);
    expect(sale.status).toBe(201);

    const res = await request(app)
      .post(`/api/returns/${sale.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnType: 'partial',
        items: [{ product: product._id.toString(), quantity: 5 }],
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/exceeds/i);
  });

  it('rejects double return on same sale', async () => {
    const { product, token } = await seed();

    const sale = await createSale(app, token, product._id.toString(), 2, 200);
    expect(sale.status).toBe(201);

    await request(app)
      .post(`/api/returns/${sale.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnType: 'full',
        items: [{ product: product._id.toString(), quantity: 2 }],
      });

    const res = await request(app)
      .post(`/api/returns/${sale.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnType: 'full',
        items: [{ product: product._id.toString(), quantity: 2 }],
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already been returned/i);
  });

  it('rejects invalid sale id', async () => {
    const { token } = await seed();
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .post(`/api/returns/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnType: 'full',
        items: [{ product: fakeId.toString(), quantity: 1 }],
      });

    expect(res.status).toBe(404);
  });

  it('rejects invalid returnType', async () => {
    const { product, token } = await seed();

    const sale = await createSale(app, token, product._id.toString(), 1, 100);
    expect(sale.status).toBe(201);

    const res = await request(app)
      .post(`/api/returns/${sale.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnType: 'wrong',
        items: [{ product: product._id.toString(), quantity: 1 }],
      });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/returns (stats)', () => {
  it('computes totalReturned from the full return history, independent of pagination', async () => {
    const { product, token } = await seed();

    const sale1 = await createSale(app, token, product._id.toString(), 4, 400);
    await request(app).post(`/api/returns/${sale1.body._id}`).set('Authorization', `Bearer ${token}`).send({
      returnType: 'partial', items: [{ product: product._id.toString(), quantity: 1 }],
    });

    const sale2 = await createSale(app, token, product._id.toString(), 2, 200);
    await request(app).post(`/api/returns/${sale2.body._id}`).set('Authorization', `Bearer ${token}`).send({
      returnType: 'full', items: [{ product: product._id.toString(), quantity: 2 }],
    });

    const res = await request(app)
      .get('/api/returns?page=1&limit=1')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.stats.totalReturns).toBe(2);
    expect(res.body.stats.totalReturned).toBe(300);
  });
});
