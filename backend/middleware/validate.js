import { validationResult } from 'express-validator';
import { sendError } from '../utils/apiResponse.js';

export function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return sendError(res, 400, 'Validation failed.', result.array());
  }
  return next();
}
