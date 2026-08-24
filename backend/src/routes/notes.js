import express from 'express';
import { Note } from '../models/Note.js';
import { Course } from '../models/Course.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { enforceUserTenant } from '../middleware/tenant.js';

const router = express.Router();

/**
 * GET /api/notes
 * Public route to list notes, scoped by collegeId and optionally courseId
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

    const notes = await Note.find(filter)
      .populate('courseId', 'title code department')
      .populate('collegeId', 'name slug branding')
      .populate('uploadedBy', 'name role')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ notes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notes: ' + err.message });
  }
});

/**
 * GET /api/notes/:id
 * Public route to view single note metadata and public file URL
 */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findById(id)
      .populate('courseId', 'title code department')
      .populate('collegeId', 'name slug branding')
      .populate('uploadedBy', 'name role');

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.json({ note });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch note: ' + err.message });
  }
});

/**
 * POST /api/notes
 * Instructor / Admin creates note record with pre-uploaded R2 fileUrl.
 * Strict multi-tenant: enforces req.user.collegeId and verifies courseId belongs to that college.
 */
router.post(
  '/',
  requireAuth,
  requireRole('instructor', 'admin'),
  enforceUserTenant,
  async (req, res) => {
    try {
      const { title, courseId, fileUrl, fileType = 'application/pdf', fileSize = 0, collegeId } = req.body;

      if (!title || !courseId || !fileUrl) {
        return res.status(400).json({ error: 'Title, courseId, and fileUrl are required' });
      }

      // Verify the target course belongs to the user's college
      const course = await Course.findOne({ _id: courseId, collegeId });
      if (!course) {
        return res.status(403).json({
          error: 'Course not found or does not belong to your college',
        });
      }

      const note = await Note.create({
        title: title.trim(),
        collegeId, // Guaranteed from req.user.collegeId
        courseId: course._id,
        fileUrl: fileUrl.trim(),
        fileType,
        fileSize,
        uploadedBy: req.user._id,
      });

      const populated = await Note.findById(note._id)
        .populate('courseId', 'title code department')
        .populate('collegeId', 'name slug branding')
        .populate('uploadedBy', 'name role');

      res.status(201).json({ note: populated });
    } catch (err) {
      res.status(500).json({ error: 'Failed to create note: ' + err.message });
    }
  }
);

export default router;
