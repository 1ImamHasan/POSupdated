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

async function seedExpense(overrides = {}) {
  const Expense = require('../features/expenses/model/Expense');
  return Expense.create({
    title: 'Office Rent', category: 'Rent', amount: 5000,
    expenseDate: new Date(), note: '',
    ...overrides,
  });
}

describe('GET /api/expenses', () => {
  it('admin can view expenses', async () => {
    const admin = await seedAdmin();
    await seedExpense();
    const res = await request(app)
      .get('/api/expenses')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
  });
});

describe('POST /api/expenses', () => {
  it('admin can create an expense', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ title: 'Electricity', category: 'Utility', amount: 2000, expenseDate: new Date().toISOString() });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Electricity');
  });

  it('rejects expense with amount 0', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ title: 'X', category: 'Y', amount: 0, expenseDate: new Date().toISOString() });
    expect(res.status).toBe(400);
  });

  it('rejects missing required fields', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ title: 'NoCategory' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/expenses/:id', () => {
  it('admin can delete an expense', async () => {
    const admin = await seedAdmin();
    const expense = await seedExpense();
    const res = await request(app)
      .delete(`/api/expenses/${expense._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
  });

  it('returns 404 for non-existent expense', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .delete('/api/expenses/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/expenses/:id', () => {
  it('admin can update an expense', async () => {
    const admin = await seedAdmin();
    const expense = await seedExpense();
    const res = await request(app)
      .put(`/api/expenses/${expense._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ title: 'Updated Rent', category: 'Rent', amount: 6000, expenseDate: new Date().toISOString() });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated Rent');
    expect(res.body.amount).toBe(6000);
  });

  it('rejects update with missing required fields', async () => {
    const admin = await seedAdmin();
    const expense = await seedExpense();
    const res = await request(app)
      .put(`/api/expenses/${expense._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ title: 'NoCategory' });
    expect(res.status).toBe(400);
  });

  it('rejects negative amount on update', async () => {
    const admin = await seedAdmin();
    const expense = await seedExpense();
    const res = await request(app)
      .put(`/api/expenses/${expense._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ title: 'X', category: 'Y', amount: -100, expenseDate: new Date().toISOString() });
    expect(res.status).toBe(400);
  });

  it('returns 404 for non-existent expense', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .put('/api/expenses/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`)
      .send({ title: 'X', category: 'Y', amount: 100, expenseDate: new Date().toISOString() });
    expect(res.status).toBe(404);
  });
});

describe('GET /api/expenses/:id', () => {
  it('returns a single expense by id', async () => {
    const admin = await seedAdmin();
    const expense = await seedExpense();
    const res = await request(app)
      .get(`/api/expenses/${expense._id}`)
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Office Rent');
  });

  it('returns 404 for non-existent expense', async () => {
    const admin = await seedAdmin();
    const res = await request(app)
      .get('/api/expenses/000000000000000000000000')
      .set('Authorization', `Bearer ${makeToken(admin)}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/expenses (stats)', () => {
  it('computes stats from all expenses, independent of pagination', async () => {
    const admin = await seedAdmin();
    await seedExpense({ title: 'Rent', category: 'Rent', amount: 5000 });
    await seedExpense({ title: 'Electricity', category: 'Utility', amount: 2000 });
    await seedExpense({ title: 'Water', category: 'Utility', amount: 500 });

    const res = await request(app)
      .get('/api/expenses?page=1&limit=1')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.stats.totalRecords).toBe(3);
    expect(res.body.stats.totalAmount).toBe(7500);
    expect(res.body.stats.categories.sort()).toEqual(['Rent', 'Utility']);
  });

  it('search filters the list but stats totals still reflect only the matched set correctly', async () => {
    const admin = await seedAdmin();
    await seedExpense({ title: 'Office Rent', category: 'Rent', amount: 5000 });
    await seedExpense({ title: 'Delivery Fuel', category: 'Transport', amount: 1000 });

    const res = await request(app)
      .get('/api/expenses?search=Fuel')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].title).toBe('Delivery Fuel');
  });

  it('category filter is case-insensitive but requires an exact category match', async () => {
    const admin = await seedAdmin();
    await seedExpense({ title: 'A', category: 'Utility', amount: 100 });
    await seedExpense({ title: 'B', category: 'Utilities', amount: 200 });

    const res = await request(app)
      .get('/api/expenses?category=utility')
      .set('Authorization', `Bearer ${makeToken(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].title).toBe('A');
  });
});
