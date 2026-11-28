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

async function seedProduct(overrides = {}) {
  const Product = require('../features/products/model/Product');
  return Product.create({
    name: 'Rice', category: 'Grocery', purchasePrice: 50,
    salePrice: 65, stock: 100, unit: 'kg', barcode: 'BAR001',
    ...overrides,
  });
}

describe('GET /api/products', () => {
  it('returns product list for authenticated user', async () => {
    const admin = await seedAdmin();
    await seedProduct();
    const res = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
  });

  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/products', () => {
  it('admin can create a product', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Sugar', category: 'Grocery', purchasePrice: 40, salePrice: 55, stock: 50, unit: 'kg' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Sugar');
  });

  it('rejects product with missing required fields', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Sugar' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/products/:id', () => {
  it('admin can update a product', async () => {
    const admin = await seedAdmin();
    const product = await seedProduct();
    const res = await request(app)
      .put(`/api/products/${product._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Basmati Rice', category: 'Grocery', purchasePrice: 60, salePrice: 80, stock: 80, unit: 'kg' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Basmati Rice');
  });

  it('returns 404 for non-existent product', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/products/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'X', category: 'Y', purchasePrice: 1, salePrice: 2, stock: 1, unit: 'kg' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/products/:id', () => {
  it('admin can delete a product', async () => {
    const admin = await seedAdmin();
    const product = await seedProduct();
    const res = await request(app)
      .delete(`/api/products/${product._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
  });

  it('returns 404 for non-existent product', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .delete('/api/products/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/products (error branches)', () => {
  it('rejects duplicate barcode', async () => {
    const admin = await seedAdmin();
    await seedProduct({ barcode: 'DUPBAR001' });
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Sugar', category: 'Grocery', purchasePrice: 40, salePrice: 55, stock: 50, unit: 'kg', barcode: 'DUPBAR001' });
    expect(res.status).toBe(409);
  });

  it('ignores client-sent purchasePrice on creation, always creates with 0', async () => {
    // purchasePrice is backend-controlled (see productService.js) — it is
    // never read from the request body, so even a negative value here has
    // no effect. Product is always created with purchasePrice: 0.
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Sugar', category: 'Grocery', purchasePrice: -10, salePrice: 55, unit: 'kg' });
    expect(res.status).toBe(201);
    expect(res.body.purchasePrice).toBe(0);
  });
});

describe('PUT /api/products/:id (error branches)', () => {
  it('rejects updating to a barcode already used by another product', async () => {
    const admin = await seedAdmin();
    await seedProduct({ barcode: 'OTHERBAR', name: 'Other' });
    const target = await seedProduct({ barcode: 'TARGETBAR', name: 'Target' });
    const res = await request(app)
      .put(`/api/products/${target._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'Target', category: 'Grocery', purchasePrice: 10, salePrice: 20, stock: 5, unit: 'kg', barcode: 'OTHERBAR' });
    expect(res.status).toBe(409);
  });

  it('rejects negative salePrice on update', async () => {
    const admin = await seedAdmin();
    const product = await seedProduct();
    const res = await request(app)
      .put(`/api/products/${product._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ name: 'X', category: 'Y', purchasePrice: 10, salePrice: -5, stock: 5, unit: 'kg' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/products (pagination)', () => {
  it('respects page and limit query params', async () => {
    const admin = await seedAdmin();
    for (let i = 0; i < 5; i++) {
      await seedProduct({ name: `Product ${i}`, barcode: `PBAR${i}` });
    }
    const res = await request(app)
      .get('/api/products?page=2&limit=2')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.page).toBe(2);
    expect(res.body.total).toBe(5);
  });
});

describe('GET /api/products/:id', () => {
  it('returns a single product by id', async () => {
    const admin = await seedAdmin();
    const product = await seedProduct();
    const res = await request(app)
      .get(`/api/products/${product._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Rice');
  });

  it('returns 404 for non-existent product', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/products/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/products/:id/pricing-preview', () => {
  it('uses current salePrice when no salePrice query param is given', async () => {
    // seedProduct default: purchasePrice 50, salePrice 65 -> profit 15, markup 30%
    const admin = await seedAdmin();
    const product = await seedProduct();
    const res = await request(app)
      .get(`/api/products/${product._id}/pricing-preview`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      cost: 50, salePrice: 65, profitAmount: 15, marginPercent: 30, status: 'excellent',
    });
  });

  it('computes pricing for a hypothetical salePrice without changing the product', async () => {
    const admin = await seedAdmin();
    const product = await seedProduct(); // purchasePrice 50, salePrice 65
    const res = await request(app)
      .get(`/api/products/${product._id}/pricing-preview?salePrice=40`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      cost: 50, salePrice: 40, profitAmount: -10, status: 'loss',
    });

    const Product = require('../features/products/model/Product');
    const unchanged = await Product.findById(product._id);
    expect(unchanged.salePrice).toBe(65); // preview never persists
  });

  it('rejects a negative salePrice query param', async () => {
    const admin = await seedAdmin();
    const product = await seedProduct();
    const res = await request(app)
      .get(`/api/products/${product._id}/pricing-preview?salePrice=-5`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(400);
  });

  it('rejects a non-numeric salePrice query param', async () => {
    const admin = await seedAdmin();
    const product = await seedProduct();
    const res = await request(app)
      .get(`/api/products/${product._id}/pricing-preview?salePrice=abc`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(400);
  });

  it('returns 404 for non-existent product', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/products/000000000000000000000000/pricing-preview')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });

  it('returns 401 for unauthenticated request', async () => {
    const product = await seedProduct();
    const res = await request(app)
      .get(`/api/products/${product._id}/pricing-preview`);
    expect(res.status).toBe(401);
  });
});

describe('GET /api/products (stats)', () => {
  it('computes stats from the full inventory, independent of pagination and filters', async () => {
    const admin = await seedAdmin();
    const Setting = require('../features/settings/model/Setting');
    await Setting.create({ lowStockThreshold: 10 });

    await seedProduct({ name: 'A', category: 'Grocery', stock: 5,  barcode: 'STAT-A' });
    await seedProduct({ name: 'B', category: 'Grocery', stock: 0,  barcode: 'STAT-B' });
    await seedProduct({ name: 'C', category: 'Snacks',  stock: 50, barcode: 'STAT-C' });

    const res = await request(app)
      .get('/api/products?page=1&limit=1')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.stats.totalProducts).toBe(3);
    expect(res.body.stats.lowStock).toBe(1);
    expect(res.body.stats.outOfStock).toBe(1);
    expect(res.body.stats.categories.sort()).toEqual(['Grocery', 'Snacks']);
    expect(res.body.stats.lowStockThreshold).toBe(10);
  });

  it('search matches products beyond the current page, not scoped to pagination', async () => {
    const admin = await seedAdmin();
    for (let i = 0; i < 3; i++) {
      await seedProduct({ name: `Filler ${i}`, barcode: `FIL${i}` });
    }
    await seedProduct({ name: 'Special Widget', barcode: 'SPECIAL01' });

    const res = await request(app)
      .get('/api/products?page=1&limit=2&search=Special')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].name).toBe('Special Widget');
    expect(res.body.total).toBe(1);
  });

  it('stockFilter=outofstock returns only zero-stock products', async () => {
    const admin = await seedAdmin();
    await seedProduct({ name: 'InStock', stock: 20, barcode: 'STK-IN' });
    await seedProduct({ name: 'OutOfStock', stock: 0, barcode: 'STK-OUT' });

    const res = await request(app)
      .get('/api/products?stockFilter=outofstock')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].name).toBe('OutOfStock');
  });
});
