const mongoose = require('mongoose');
const Expense = require('../models/Expense');

const ALLOWED_FIELDS = ['title', 'amount', 'category', 'date', 'note'];
const ALLOWED_CATEGORIES = Expense.schema.path('category').enumValues;

const pickAllowedFields = (body) => {
  const source = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const result = {};
  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(source, field)) {
      result[field] = source[field];
    }
  }
  return result;
};

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

exports.createExpense = asyncHandler(async (req, res) => {
  const data = pickAllowedFields(req.body);
  const expense = await Expense.create(data);
  res.status(201).json(expense);
});

exports.getExpenses = asyncHandler(async (req, res) => {
  const { category, month } = req.query;
  const filter = {};

  if (category !== undefined && category !== '') {
    if (typeof category !== 'string' || !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
      });
    }
    filter.category = category;
  }

  if (month) {
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'month must be in YYYY-MM format' });
    }
    const start = new Date(`${month}-01T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCMonth(end.getUTCMonth() + 1);
    filter.date = { $gte: start, $lt: end };
  }

  const expenses = await Expense.find(filter).sort({ date: -1 });
  res.json(expenses);
});

exports.updateExpense = asyncHandler(async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: 'Invalid ID or value format' });
  }
  const updates = pickAllowedFields(req.body);
  const expense = await Expense.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  res.json(expense);
});

exports.deleteExpense = asyncHandler(async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: 'Invalid ID or value format' });
  }
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  res.json({ message: 'Expense deleted' });
});

exports.getSummary = asyncHandler(async (req, res) => {
  const summary = await Expense.aggregate([
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const grandTotal = summary.reduce((sum, item) => sum + item.total, 0);
  res.json({ grandTotal, byCategory: summary });
});
