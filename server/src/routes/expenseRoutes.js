const express = require('express');
const {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
  getSummary,
} = require('../controllers/expenseController');

const router = express.Router();

router.get('/summary', getSummary); // must come before /:id
router.route('/').get(getExpenses).post(createExpense);
router.route('/:id').put(updateExpense).delete(deleteExpense);

module.exports = router;
