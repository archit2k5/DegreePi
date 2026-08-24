import express from 'express';
import { Course } from '../models/Course.js';
import { Note } from '../models/Note.js';
import { Lecture } from '../models/Lecture.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { enforceUserTenant, resolveCollege } from '../middleware/tenant.js';

const router = express.Router();

/**
 * GET /api/courses
 * Public route to list courses, filtered by collegeId or collegeSlug
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { collegeId, department, search } = req.query;

    const filter = {};
    if (collegeId) {
      filter.collegeId = collegeId;
    }
    if (department) {
      filter.department = department;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
    }

    const courses = await Course.find(filter)
      .populate('collegeId', 'name slug branding')
      .sort({ department: 1, title: 1 })
      .lean();

    // Attach notes and lecture counts to each course
    const enriched = await Promise.all(
      courses.map(async (course) => {
        const [noteCount, lectureCount] = await Promise.all([
          Note.countDocuments({ courseId: course._id }),
          Lecture.countDocuments({ courseId: course._id }),
        ]);

        return {
          ...course,
          stats: {
            notes: noteCount,
            lectures: lectureCount,
          },
        };
      })
    );

    res.json({ courses: enriched });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses: ' + err.message });
  }
});

/**
 * GET /api/courses/:id
 * Public route to fetch course details with notes and lectures
 */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id).populate('collegeId', 'name slug branding');

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const [notes, lectures] = await Promise.all([
      Note.find({ courseId: course._id })
        .populate('uploadedBy', 'name role')
        .sort({ createdAt: -1 })
        .lean(),
      Lecture.find({ courseId: course._id }).sort({ order: 1, createdAt: 1 }).lean(),
    ]);

    res.json({
      course,
      notes,
      lectures,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch course: ' + err.message });
  }
});

/**
 * POST /api/courses
 * Instructor / Admin creation.
 * Strict multi-tenant: collegeId is forced from req.user.collegeId via enforceUserTenant.
 */
router.post(
  '/',
  requireAuth,
  requireRole('instructor', 'admin'),
  enforceUserTenant,
  async (req, res) => {
    try {
      const { title, code, department, description, collegeId } = req.body;

      if (!title || !department) {
        return res.status(400).json({ error: 'Title and department are required' });
      }

      const course = await Course.create({
        title: title.trim(),
        code: (code || '').trim(),
        department: department.trim(),
        description: (description || '').trim(),
        collegeId, // Guaranteed from req.user.collegeId
      });

      const populated = await Course.findById(course._id).populate('collegeId');

      res.status(201).json({ course: populated });
    } catch (err) {
      res.status(500).json({ error: 'Failed to create course: ' + err.message });
    }
  }
);

export default router;
