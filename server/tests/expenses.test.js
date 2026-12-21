require('dotenv').config();
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const Expense = require('../src/models/Expense');

const TEST_URI = process.env.MONGO_URI_TEST;

beforeAll(async () => {
  if (!TEST_URI) {
    throw new Error(
      'MONGO_URI_TEST environment variable is required to run tests.'
    );
  }
  if (TEST_URI === process.env.MONGO_URI) {
    throw new Error(
      'MONGO_URI_TEST must point to a separate database from MONGO_URI.'
    );
  }
  await mongoose.connect(TEST_URI);
  await Expense.deleteMany({});
});

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    await Expense.deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
});

describe('Expenses API', () => {
  test('POST /api/expenses creates a valid expense', async () => {
    const payload = {
      title: 'Grocery run',
      amount: 42.5,
      category: 'Food',
      date: '2026-12-10',
      note: 'Weekly essentials',
      extraField: 'should-be-ignored',
    };

    const res = await request(app).post('/api/expenses').send(payload);

    expect(res.status).toBe(201);
    expect(res.body._id).toBeDefined();
    expect(res.body.title).toBe('Grocery run');
    expect(res.body.amount).toBe(42.5);
    expect(res.body.category).toBe('Food');
    expect(res.body.note).toBe('Weekly essentials');
    expect(res.body.date.slice(0, 10)).toBe('2026-12-10');
    expect(res.body.extraField).toBeUndefined();

    const saved = await Expense.findById(res.body._id);
    expect(saved).not.toBeNull();
    expect(saved.title).toBe('Grocery run');
  });

  test('POST /api/expenses rejects invalid amount with 400', async () => {
    const zeroRes = await request(app).post('/api/expenses').send({
      title: 'Free item',
      amount: 0,
      category: 'Other',
    });
    expect(zeroRes.status).toBe(400);
    expect(zeroRes.body.message).toBe('Validation failed');

    const negativeRes = await request(app).post('/api/expenses').send({
      title: 'Refund',
      amount: -15,
      category: 'Shopping',
    });
    expect(negativeRes.status).toBe(400);
    expect(negativeRes.body.message).toBe('Validation failed');

    const count = await Expense.countDocuments();
    expect(count).toBe(0);
  });

  test('GET /api/expenses lists expenses sorted by date descending', async () => {
    await Expense.insertMany([
      { title: 'Older', amount: 10, category: 'Bills', date: '2026-11-01' },
      { title: 'Newer', amount: 25, category: 'Food', date: '2026-12-15' },
    ]);

    const res = await request(app).get('/api/expenses');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].title).toBe('Newer');
    expect(res.body[1].title).toBe('Older');
  });

  test('GET /api/expenses filters by category and rejects invalid category', async () => {
    await Expense.insertMany([
      { title: 'Lunch', amount: 14, category: 'Food', date: '2026-12-10' },
      { title: 'Flight', amount: 250, category: 'Travel', date: '2026-12-11' },
      { title: 'Coffee', amount: 5, category: 'Food', date: '2026-12-12' },
    ]);

    const res = await request(app).get('/api/expenses?category=Food');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.every((item) => item.category === 'Food')).toBe(true);

    const invalidRes = await request(app).get('/api/expenses?category=Invalid');
    expect(invalidRes.status).toBe(400);
  });

  test('PUT /api/expenses/:id updates allowed fields', async () => {
    const existing = await Expense.create({
      title: 'Bus pass',
      amount: 30,
      category: 'Travel',
      date: '2026-12-05',
    });

    const res = await request(app)
      .put(`/api/expenses/${existing._id}`)
      .send({
        title: 'Train pass',
        amount: 45,
        category: 'Travel',
        note: 'Monthly',
        unexpected: 'ignored',
      });

    expect(res.status).toBe(200);
    expect(res.body._id).toBe(String(existing._id));
    expect(res.body.title).toBe('Train pass');
    expect(res.body.amount).toBe(45);
    expect(res.body.note).toBe('Monthly');
    expect(res.body.unexpected).toBeUndefined();

    const updated = await Expense.findById(existing._id);
    expect(updated.title).toBe('Train pass');
    expect(updated.amount).toBe(45);
  });

  test('DELETE /api/expenses/:id deletes an expense', async () => {
    const existing = await Expense.create({
      title: 'Headphones',
      amount: 80,
      category: 'Shopping',
      date: '2026-12-02',
    });

    const res = await request(app).delete(`/api/expenses/${existing._id}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Expense deleted' });

    const remaining = await Expense.findById(existing._id);
    expect(remaining).toBeNull();
  });

  test('DELETE /api/expenses/:id returns 400 for an invalid ObjectId', async () => {
    const res = await request(app).delete('/api/expenses/not-a-valid-id');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: 'Invalid ID or value format' });
  });

  test('GET /api/expenses/summary returns grandTotal and per-category breakdown', async () => {
    await Expense.insertMany([
      { title: 'Dinner', amount: 19.5, category: 'Food', date: '2026-12-01' },
      { title: 'Snacks', amount: 10.5, category: 'Food', date: '2026-12-02' },
      { title: 'Electric bill', amount: 60, category: 'Bills', date: '2026-12-03' },
      { title: 'Taxi', amount: 25, category: 'Travel', date: '2026-12-04' },
    ]);

    const res = await request(app).get('/api/expenses/summary');

    expect(res.status).toBe(200);
    expect(res.body.grandTotal).toBe(115);
    expect(res.body.byCategory).toEqual([
      { _id: 'Bills', total: 60, count: 1 },
      { _id: 'Food', total: 30, count: 2 },
      { _id: 'Travel', total: 25, count: 1 },
    ]);
  });
});
