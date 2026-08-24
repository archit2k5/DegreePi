import mongoose from 'mongoose';
import { College } from '../models/College.js';

/**
 * Tenant scoping for write operations:
 * Ensures the collegeId is derived directly from the authenticated user's JWT
 * and never trusted from req.body or client parameters.
 */
export function enforceUserTenant(req, res, next) {
  if (!req.user || !req.user.collegeId) {
    return res.status(403).json({
      error: 'Tenant context missing: user has no associated college',
    });
  }

  // Force overwrite any client-supplied collegeId with user's verified collegeId
  req.body.collegeId = req.user.collegeId;
  next();
}

/**
 * Helper middleware to resolve college from either slug or ID in public routes
 */
export async function resolveCollege(req, res, next) {
  try {
    const { collegeId, slug } = req.params;
    let college = null;

    if (collegeId) {
      if (mongoose.isValidObjectId(collegeId)) {
        college = await College.findById(collegeId);
      } else {
        college = await College.findOne({ slug: collegeId.toLowerCase() });
      }
    } else if (slug) {
      college = await College.findOne({ slug: slug.toLowerCase() });
    }

    if (!college) {
      return res.status(404).json({ error: 'College not found' });
    }

    req.college = college;
    req.collegeId = college._id;
    next();
  } catch (err) {
    res.status(500).json({ error: 'Failed to resolve college context' });
  }
}
