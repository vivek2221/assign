import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Signs a JWT containing minimal identity claims.
 * @param {{ userId: string, role: string }} payload
 */
export function signToken(payload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

/**
 * Verifies a JWT and returns the decoded payload.
 * @param {string} token
 */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
