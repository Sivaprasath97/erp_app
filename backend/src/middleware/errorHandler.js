const { isProduction } = require('../config/env');

const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Express identifies error middleware by its 4 arguments, so `_next` must stay.
const errorHandler = (err, req, res, _next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid identifier';
  }
  if (err.code === 11000) {
    status = 409;
    message = 'A record with this value already exists';
  }
  if (err.type === 'entity.too.large') status = 413;

  if (status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
    if (isProduction) message = 'Internal server error';
  }

  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };
