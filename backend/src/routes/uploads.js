import express from 'express';
import { generateUploadUrl } from '../config/r2.js';
import { College } from '../models/College.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();

/**
 * POST /api/uploads/presigned-url
 * Generates a short-lived signed PUT upload URL directly for Cloudflare R2.
 * Restricted to instructor and admin roles.
 */
router.post(
  '/presigned-url',
  requireAuth,
  requireRole('instructor', 'admin'),
  async (req, res) => {
    try {
      const { fileName, fileType } = req.body;

      if (!fileName || !fileType) {
        return res.status(400).json({ error: 'fileName and fileType are required' });
      }

      // Fetch college slug for organized R2 bucket keys
      const college = await College.findById(req.user.collegeId);
      const collegeSlug = college ? college.slug : 'general';

      const { uploadUrl, publicUrl, key, isMock } = await generateUploadUrl({
        fileName,
        fileType,
        collegeSlug,
      });

      res.json({
        uploadUrl,
        publicUrl,
        key,
        expiresInSeconds: 900,
        isMock: !!isMock,
      });
    } catch (err) {
      console.error('Presigned URL error:', err);
      res.status(500).json({ error: 'Failed to generate upload URL: ' + err.message });
    }
  }
);

/**
 * Dev fallback direct-upload receiver:
 * Accepts the PUT request directly from the browser when running without live R2 credentials.
 */
const mockStorageDir = path.resolve('public/mock-r2-cdn');
if (!fs.existsSync(mockStorageDir)) {
  fs.mkdirSync(mockStorageDir, { recursive: true });
}

router.put('/mock-direct-put', (req, res) => {
  const rawKey = req.query.key;
  if (!rawKey) {
    return res.status(400).send('Missing key');
  }

  const filePath = path.join(mockStorageDir, rawKey);
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const writeStream = fs.createWriteStream(filePath);
  req.pipe(writeStream);

  writeStream.on('finish', () => {
    res.status(200).send('Direct upload stored in mock R2');
  });

  writeStream.on('error', (err) => {
    res.status(500).send('Failed to write mock upload: ' + err.message);
  });
});

export default router;
