import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { College } from '../models/College.js';
import { UserActivity } from '../models/UserActivity.js';
import { generateToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

/**
 * Merge anonymous activities to user upon signup or login.
 * Handles duplicate (userId, contentId) pairs cleanly.
 */
async function mergeAnonymousActivities(userId, anonId, collegeId) {
  if (!anonId) return 0;

  const anonActivities = await UserActivity.find({ anonId });
  if (!anonActivities.length) return 0;

  let mergedCount = 0;

  for (const anonAct of anonActivities) {
    const existingUserAct = await UserActivity.findOne({
      userId,
      contentId: anonAct.contentId,
    });

    if (existingUserAct) {
      // User already interacted with this content item: update with the max progress
      const higherProgress = Math.max(
        existingUserAct.progressPercent || 0,
        anonAct.progressPercent || 0
      );
      const isCompleted =
        existingUserAct.status === 'completed' || anonAct.status === 'completed';

      existingUserAct.progressPercent = higherProgress;
      existingUserAct.status = isCompleted
        ? 'completed'
        : higherProgress > 0
        ? 'in_progress'
        : 'started';
      existingUserAct.lastAccessedAt = new Date();
      await existingUserAct.save();

      // Delete the anonymous duplicate
      await UserActivity.findByIdAndDelete(anonAct._id);
      mergedCount++;
    } else {
      // Reassign anonymous doc to user
      anonAct.userId = userId;
      anonAct.anonId = null;
      if (collegeId) {
        anonAct.collegeId = collegeId;
      }
      await anonAct.save();
      mergedCount++;
    }
  }

  return mergedCount;
}

/**
 * POST /api/auth/signup
 */
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role = 'student', collegeId, anonId } = req.body;

    if (!name || !email || !password || !collegeId) {
      return res.status(400).json({ error: 'Name, email, password, and college are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const college = await College.findById(collegeId);
    if (!college) {
      return res.status(404).json({ error: 'Selected college does not exist' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: ['student', 'instructor', 'admin'].includes(role) ? role : 'student',
      collegeId: college._id,
    });

    const token = generateToken(user);

    // Merge guest activity
    let mergedCount = 0;
    if (anonId) {
      mergedCount = await mergeAnonymousActivities(user._id, anonId, college._id);
    }

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      collegeId: {
        _id: college._id,
        name: college.name,
        slug: college.slug,
        branding: college.branding,
      },
    };

    res.status(201).json({
      message: 'Signup successful',
      token,
      user: safeUser,
      mergedActivitiesCount: mergedCount,
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Failed to complete signup: ' + err.message });
  }
});

/**
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password, anonId } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).populate('collegeId');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);

    // Merge guest activity
    let mergedCount = 0;
    if (anonId) {
      mergedCount = await mergeAnonymousActivities(user._id, anonId, user.collegeId._id);
    }

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      collegeId: user.collegeId,
    };

    res.json({
      message: 'Login successful',
      token,
      user: safeUser,
      mergedActivitiesCount: mergedCount,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Failed to complete login: ' + err.message });
  }
});

/**
 * GET /api/auth/me
 */
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('collegeId').select('-passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

export default router;
