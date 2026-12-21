const express = require('express');
const cors = require('cors');
const expenseRoutes = require('./src/routes/expenseRoutes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/expenses', expenseRoutes);
app.use(errorHandler);

module.exports = app;
