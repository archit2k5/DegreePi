import express from 'express';
import { College } from '../models/College.js';
import { Course } from '../models/Course.js';
import { Note } from '../models/Note.js';
import { Lecture } from '../models/Lecture.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/colleges
 * Public list of all colleges with content metrics
 */
router.get('/', async (req, res) => {
  try {
    const colleges = await College.find().sort({ name: 1 }).lean();

    // Enrich with counts
    const enriched = await Promise.all(
      colleges.map(async (college) => {
        const [courseCount, noteCount, lectureCount] = await Promise.all([
          Course.countDocuments({ collegeId: college._id }),
          Note.countDocuments({ collegeId: college._id }),
          Lecture.countDocuments({ collegeId: college._id }),
        ]);

        return {
          ...college,
          stats: {
            courses: courseCount,
            notes: noteCount,
            lectures: lectureCount,
          },
        };
      })
    );

    res.json({ colleges: enriched });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch colleges: ' + err.message });
  }
});

/**
 * GET /api/colleges/:slug
 * Public college details with summary stats
 */
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const college = await College.findOne({ slug: slug.toLowerCase() }).lean();

    if (!college) {
      return res.status(404).json({ error: 'College not found' });
    }

    const [courseCount, noteCount, lectureCount] = await Promise.all([
      Course.countDocuments({ collegeId: college._id }),
      Note.countDocuments({ collegeId: college._id }),
      Lecture.countDocuments({ collegeId: college._id }),
    ]);

    const departments = await Course.distinct('department', { collegeId: college._id });

    res.json({
      college: {
        ...college,
        departments,
        stats: {
          courses: courseCount,
          notes: noteCount,
          lectures: lectureCount,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch college: ' + err.message });
  }
});

/**
 * POST /api/colleges
 * Admin creation
 */
router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { name, slug, branding } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ error: 'College name and slug are required' });
    }

    const college = await College.create({
      name,
      slug: slug.toLowerCase().trim(),
      branding,
    });

    res.status(201).json({ college });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create college: ' + err.message });
  }
});

export default router;
