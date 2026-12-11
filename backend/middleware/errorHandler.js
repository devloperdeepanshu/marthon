const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join('. ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid record identifier provided.';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'A duplicate record already exists.';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image size must not exceed 5 MB.' : err.message;
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error ${statusCode}]:`, message);
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = { notFoundHandler, errorHandler };
