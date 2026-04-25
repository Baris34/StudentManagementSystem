const express = require('express');
const { initializeSchema } = require('./db/schema');
const apiRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

initializeSchema();

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
