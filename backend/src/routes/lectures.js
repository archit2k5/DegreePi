import express from 'express';
import { Lecture } from '../models/Lecture.js';
import { Course } from '../models/Course.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { enforceUserTenant } from '../middleware/tenant.js';

const router = express.Router();

/**
 * Helper to extract YouTube video ID from various URL formats or raw ID
 */
function extractYoutubeId(input) {
  if (!input) return null;
  const str = input.trim();

  // If already just an 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return str;
  }

  // Handle standard URL formats:
  // https://www.youtube.com/watch?v=VIDEO_ID
  // https://youtu.be/VIDEO_ID
  // https://www.youtube.com/embed/VIDEO_ID
  const match = str.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );

  return match ? match[1] : null;
}

/**
 * GET /api/lectures
 * Public route to list lectures, scoped by collegeId and optionally courseId
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { collegeId, courseId, search } = req.query;

    const filter = {};
    if (collegeId) filter.collegeId = collegeId;
    if (courseId) filter.courseId = courseId;
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const lectures = await Lecture.find(filter)
      .populate('courseId', 'title code department')
      .populate('collegeId', 'name slug branding')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    res.json({ lectures });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch lectures: ' + err.message });
  }
});

/**
 * GET /api/lectures/:id
 * Public route to view single lecture
 */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const lecture = await Lecture.findById(id)
      .populate('courseId', 'title code department')
      .populate('collegeId', 'name slug branding');

    if (!lecture) {
      return res.status(404).json({ error: 'Lecture not found' });
    }

    res.json({ lecture });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch lecture: ' + err.message });
  }
});

/**
 * POST /api/lectures
 * Instructor / Admin creates lecture with YouTube video ID.
 * Strict multi-tenant: enforces req.user.collegeId and verifies courseId belongs to that college.
 */
router.post(
  '/',
  requireAuth,
  requireRole('instructor', 'admin'),
  enforceUserTenant,
  async (req, res) => {
    try {
      const { title, courseId, youtubeUrlOrId, durationSeconds = 0, description = '', order = 0, collegeId } = req.body;

      if (!title || !courseId || !youtubeUrlOrId) {
        return res.status(400).json({ error: 'Title, courseId, and YouTube URL/ID are required' });
      }

      const youtubeVideoId = extractYoutubeId(youtubeUrlOrId);
      if (!youtubeVideoId) {
        return res.status(400).json({ error: 'Invalid YouTube Video URL or ID' });
      }

      // Verify the target course belongs to the user's college
      const course = await Course.findOne({ _id: courseId, collegeId });
      if (!course) {
        return res.status(403).json({
          error: 'Course not found or does not belong to your college',
        });
      }

      const lecture = await Lecture.create({
        title: title.trim(),
        collegeId, // Guaranteed from req.user.collegeId
        courseId: course._id,
        youtubeVideoId,
        durationSeconds: Number(durationSeconds) || 0,
        description: description.trim(),
        order: Number(order) || 0,
      });

      const populated = await Lecture.findById(lecture._id)
        .populate('courseId', 'title code department')
        .populate('collegeId', 'name slug branding');

      res.status(201).json({ lecture: populated });
    } catch (err) {
      res.status(500).json({ error: 'Failed to create lecture: ' + err.message });
    }
  }
);

export default router;
