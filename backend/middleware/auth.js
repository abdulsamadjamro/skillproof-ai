import { ConnectSession } from '../models/Connect.js';
import { User } from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { sendError } from '../utils/apiResponse.js';

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function sessionValid(user, decoded) {
  if(user.signInLocked)return false;
  if((decoded.sv||0)!==(user.sessionVersion||0))return false;
  if(!decoded.sid)return !user.mfaEnabled; // legacy signed tokens remain valid until expiration / version revocation
  const s=await ConnectSession.findOne({_id:decoded.sid,owner:user._id,revoked:false,expiresAt:{$gt:new Date()}});
  if(!s)return false;
  if(!s.lastSeen||Date.now()-s.lastSeen.getTime()>60000)await ConnectSession.updateOne({_id:s._id,revoked:false},{$set:{lastSeen:new Date()}});
  return true;
}
export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return sendError(res, 401, 'Authentication required. Missing Bearer token.');
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return sendError(res, 401, 'Invalid session. User account no longer exists.');
    }

    if(!await sessionValid(user,decoded))return sendError(res,401,'Session revoked. Sign in again.');
    req.user = user;req.auth=decoded;
    return next();
  } catch (err) {
    return sendError(res, 401, 'Invalid or expired authentication token.');
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.sub);
      if (user&&await sessionValid(user,decoded)){req.user=user;req.auth=decoded;}
    }
  } catch {
    // Public visitors proceed unauthenticated
  }
  return next();
}
