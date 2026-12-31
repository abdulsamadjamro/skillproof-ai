import { sendError } from '../utils/apiResponse.js';

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required.');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Forbidden: role '${req.user.role}' is not authorized to perform this action.`
      );
    }
    return next();
  };
}
