import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export function signToken(user, sessionId) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      sv: user.sessionVersion||0,
      ...(sessionId?{sid:String(sessionId)}:{}),
      universityId: user.universityId ? user.universityId.toString() : null,
    },
    ENV.jwtSecret,
    { expiresIn: ENV.jwtExpiresIn }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, ENV.jwtSecret);
}
