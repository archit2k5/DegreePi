import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { User } from '../models/User.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Optional Auth Middleware:
 * Decodes JWT if present in Authorization header and attaches req.user.
 * Never blocks the request if token is missing or expired.
 */
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-passwordHash').lean();
        if (user) {
          req.user = user;
        }
      } catch (tokenErr) {
        // Expired or invalid token: ignore for optional auth, user remains unauthenticated
        req.user = null;
      }
    } else {
      req.user = null;
    }
  } catch (err) {
    req.user = null;
  }
  next();
}

/**
 * Require Auth Middleware:
 * Blocks with 401 if user is not authenticated.
 */
export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required. Please log in to perform this action.',
    });
  }
  next();
}

/**
 * Require Role Middleware:
 * Verifies req.user has one of the allowed roles (e.g. 'instructor', 'admin')
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: requires one of the following roles: ${roles.join(', ')}`,
      });
    }
    next();
  };
}

export function generateToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
      role: user.role,
      collegeId: user.collegeId,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}
