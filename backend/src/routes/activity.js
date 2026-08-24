import express from 'express';
import { UserActivity } from '../models/UserActivity.js';
import { Note } from '../models/Note.js';
import { Lecture } from '../models/Lecture.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /api/activity/track
 * Upsert tracking progress for either authenticated user or anonymous visitor (via X-Anon-Id header)
 */
router.post('/track', optionalAuth, async (req, res) => {
  try {
    const {
      contentType,
      contentId,
      collegeId,
      progressPercent = 0,
      status,
    } = req.body;

    if (!contentType || !contentId || !collegeId) {
      return res.status(400).json({
        error: 'contentType, contentId, and collegeId are required for tracking',
      });
    }

    const userId = req.user ? req.user._id : null;
    const anonId = !userId ? req.headers['x-anon-id'] || req.body.anonId : null;

    if (!userId && !anonId) {
      return res.status(400).json({
        error: 'Either authentication token or X-Anon-Id header is required to track activity',
      });
    }

    const safeProgress = Math.min(100, Math.max(0, Number(progressPercent) || 0));
    const calculatedStatus =
      status ||
      (safeProgress >= 90
        ? 'completed'
        : safeProgress > 0
        ? 'in_progress'
        : 'started');

    // Build filter based on whether user is authenticated or anonymous
    const filter = userId
      ? { userId, contentId }
      : { anonId, contentId };

    const updateDoc = {
      $set: {
        collegeId,
        contentType,
        progressPercent: safeProgress,
        status: calculatedStatus,
        lastAccessedAt: new Date(),
        ...(userId ? { userId, anonId: null } : { anonId, userId: null }),
      },
    };

    // Upsert ensuring exactly one document per (user/anon, contentId)
    const activity = await UserActivity.findOneAndUpdate(filter, updateDoc, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });

    res.json({
      message: 'Activity tracked successfully',
      activity,
    });
  } catch (err) {
    console.error('Activity tracking error:', err);
    res.status(500).json({ error: 'Failed to track activity: ' + err.message });
  }
});

/**
 * GET /api/activity
 * Get recent activity and progress for current user or guest (via X-Anon-Id)
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user._id : null;
    const anonId = !userId ? req.headers['x-anon-id'] || req.query.anonId : null;

    if (!userId && !anonId) {
      return res.json({ activities: [] });
    }

    const filter = userId ? { userId } : { anonId };

    const activities = await UserActivity.find(filter)
      .populate('collegeId', 'name slug branding')
      .sort({ lastAccessedAt: -1 })
      .limit(30)
      .lean();

    // Populate polymorphic content details (Note or Lecture)
    const populated = await Promise.all(
      activities.map(async (act) => {
        let content = null;
        if (act.contentType === 'note') {
          content = await Note.findById(act.contentId)
            .populate('courseId', 'title code department')
            .lean();
        } else if (act.contentType === 'lecture') {
          content = await Lecture.findById(act.contentId)
            .populate('courseId', 'title code department')
            .lean();
        }

        return {
          ...act,
          content,
        };
      })
    );

    // Filter out any orphaned records where content was deleted
    const validActivities = populated.filter((act) => act.content !== null);

    res.json({ activities: validActivities });
  } catch (err) {
    console.error('Fetch activity error:', err);
    res.status(500).json({ error: 'Failed to fetch activity: ' + err.message });
  }
});

export default router;
