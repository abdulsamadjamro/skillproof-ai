import { sendError } from '../utils/apiResponse.js';
import { ENV } from '../config/env.js';

export function notFound(req, res) {
  return sendError(res, 404, `Endpoint not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'CastError') {
    return sendError(res, 400, 'Invalid resource identifier format.');
  }
  if (err?.code === 11000) {
    return sendError(res, 400, 'Duplicate record detected.', Object.keys(err.keyValue || {}));
  }
  if (err?.name === 'ValidationError') {
    return sendError(res, 400, err.message);
  }
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 400, 'Uploaded file exceeds the 5 MB safety limit.');
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && ENV.nodeEnv === 'production'
      ? 'Internal server error.'
      : err.message || 'Internal server error.';

  return sendError(res, statusCode, message);
}
