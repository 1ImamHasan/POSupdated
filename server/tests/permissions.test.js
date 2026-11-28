process.env.JWT_ACCESS_SECRET  = 'test_access_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
process.env.NODE_ENV = 'test';

const request  = require('supertest');
const jwt      = require('jsonwebtoken');
const { connectTestDB, clearCollections, disconnectTestDB } = require('./testHelper');

let app;

function makeToken(user) {
  return jwt.sign(
    { id: user._id, isActive: user.isActive },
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

describe('Access control', () => {
  it('unauthenticated request returns 401', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(401);
  });

  it('expired/invalid token returns 401', async () => {
    const res = await request(app)
      .get('/api/products')
      .set('Authorization', 'Bearer totallyinvalidtoken');
    expect(res.status).toBe(401);
  });

  it('any authenticated user can create a sale', async () => {
    const User    = require('../features/users/model/User');
    const Product = require('../features/products/model/Product');

    const staff = await User.create({
      name: 'Staff', email: 'staff@test.com',
      password: 'pass1234',
    });
    const product = await Product.create({
      name: 'Widget', category: 'General',
      purchasePrice: 50, salePrice: 100, stock: 5, unit: 'pcs',
    });

    const res = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${makeToken(staff)}`)
      .send({
        items: [{ product: product._id.toString(), quantity: 1 }],
        paidAmount: 100,
        paymentMethod: 'Cash',
      });

    expect(res.status).toBe(201);
  });

  it('deactivated user is denied even with valid token', async () => {
    const User = require('../features/users/model/User');
    const user = await User.create({
      name: 'Inactive', email: 'inactive@test.com',
      password: 'pass1234', isActive: false,
    });

    const res = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${makeToken(user)}`);

    expect(res.status).toBe(403);
  });
});
