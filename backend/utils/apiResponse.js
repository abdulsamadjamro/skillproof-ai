export function sendSuccess(res, statusCode, data, message = 'OK', meta = undefined) {
  const payload = {
    success: true,
    message,
    data,
  };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
}

export function sendError(res, statusCode, message, details = undefined) {
  const payload = {
    success: false,
    error: message,
  };
  if (details) payload.details = details;
  return res.status(statusCode).json(payload);
}
