import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const {
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME = 'edupi-notes',
  R2_PUBLIC_URL = 'http://localhost:5001/mock-r2-cdn',
  PORT = 5001
} = process.env;

const hasValidR2Credentials =
  R2_ACCOUNT_ID &&
  R2_ACCESS_KEY_ID &&
  R2_SECRET_ACCESS_KEY &&
  R2_ACCOUNT_ID !== 'your_cloudflare_account_id' &&
  R2_ACCOUNT_ID !== 'sample_r2_account';

export let s3Client = null;

if (hasValidR2Credentials) {
  s3Client = new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
}

/**
 * Generate a presigned PUT upload URL and destination public URL
 * @param {Object} options
 * @param {string} options.fileName - original file name
 * @param {string} options.fileType - mime type
 * @param {string} options.collegeSlug - college slug for key organization
 * @returns {Promise<{ uploadUrl: string, publicUrl: string, key: string }>}
 */
export async function generateUploadUrl({ fileName, fileType, collegeSlug = 'common' }) {
  const extension = fileName.includes('.') ? fileName.split('.').pop() : 'pdf';
  const cleanName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const key = `colleges/${collegeSlug}/notes/${Date.now()}-${uuidv4().slice(0, 8)}-${cleanName}`;

  if (hasValidR2Credentials && s3Client) {
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: fileType,
    });

    // 15-minute expiration
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 });
    const publicUrl = `${R2_PUBLIC_URL.replace(/\/$/, '')}/${key}`;

    return { uploadUrl, publicUrl, key };
  }

  // Development Fallback: Presigned mock PUT endpoint
  // Direct client PUT still tests the exact direct-upload architecture without passing through business logic
  const mockUploadUrl = `http://localhost:${PORT}/api/uploads/mock-direct-put?key=${encodeURIComponent(key)}&type=${encodeURIComponent(fileType)}`;
  const publicUrl = `http://localhost:${PORT}/mock-r2-cdn/${key}`;

  return {
    uploadUrl: mockUploadUrl,
    publicUrl,
    key,
    isMock: true,
  };
}
