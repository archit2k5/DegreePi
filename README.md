# EDUPI — Multi-College Study Platform

A modern MERN-stack multi-college study platform for sharing notes and streaming YouTube-based video lectures with strict multi-tenant isolation, direct-to-Cloudflare R2 uploads, and guest-to-user activity migration.

---

## Architecture & Multi-Tenancy Design

1. **Multi-Tenancy Model**:
   - Single shared database across all universities with tenant-isolated content collections (`Course`, `Note`, `Lecture`).
   - Every content collection includes a `collegeId` field.
   - All queries and write operations are strictly scoped: write routes enforce `req.user.collegeId` directly from the authenticated JWT — client-supplied college IDs are never trusted for write operations.
   - Compound indexes: `{ collegeId: 1, courseId: 1 }` on `Note` and `Lecture` collections.

2. **Access Model**:
   - **Public Read Access**: Browsing colleges, courses, reading notes, and watching lectures requires NO login.
   - **Role Guarded**: Content upload and editing is restricted to `instructor` and `admin` roles.
   - **Optional Auth Middleware**: Decodes JWT if present without blocking unauthenticated requests.

3. **Cloudflare R2 Direct Uploads**:
   - Node backend issues short-lived presigned PUT upload URLs using `@aws-sdk/s3-request-presigner`.
   - Browser uploads files directly to Cloudflare R2 / S3 storage (no binary file bytes pass through the Node server).
   - Public CDN URLs are saved in MongoDB and served directly to clients for instant streaming/downloads.

4. **YouTube Video Embeds**:
   - Stores only the `youtubeVideoId` and embeds via official YouTube IFrame API (never downloading or re-hosting video files).
   - Client-side throttled progress tracking (syncs every 12 seconds, on pause, and on modal unmount).

5. **Anonymous Tracking & Post-Login Merge**:
   - Generates client-side UUID (`anonId`) stored in `localStorage` and sent via `X-Anon-Id` header.
   - Tracks learning progress in `UserActivity` using an **upsert pattern** (ensuring exactly ONE document per user/guest and content item).
   - Upon signup or login, the backend automatically merges all guest activity documents from `anonId` into the user's permanent `userId`.

---

## Quick Start Guide

### 1. Prerequisites
- Node.js 18+
- (Optional) MongoDB Atlas URI or local MongoDB instance (an automated in-memory MongoDB fallback runs automatically if no external MongoDB is running).

### 2. Seed the Database
To populate sample colleges (MIT, Stanford, Berkeley, IIT Delhi), courses, notes, and YouTube lectures:
```bash
npm run seed
```

### 3. Run Backend & Frontend
In terminal 1 (Backend on `http://localhost:5001`):
```bash
npm run dev:backend
```

In terminal 2 (Frontend on `http://localhost:5173`):
```bash
npm run dev:frontend
```

---

## 🔑 Demo Accounts (Password: `password123`)

| Role | Email | College | Permissions |
| :--- | :--- | :--- | :--- |
| **MIT Instructor** | `instructor@mit.edu` | MIT | Upload Notes (R2), Add Lectures, Create Courses |
| **MIT Admin** | `admin@mit.edu` | MIT | Full administrative access |
| **Stanford Faculty** | `instructor@stanford.edu`| Stanford | Upload content scoped to Stanford |
| **Student** | `alice@mit.edu` | MIT | Track activity and progress |

---

## 🛠️ Automated Test Suite

Run the backend test suite:
```bash
npm run test:backend
```
Validates:
- Multi-tenancy isolation
- JWT token authentication & role gates
- Presigned Cloudflare R2 PUT URL generation
- Anonymous activity tracking with `X-Anon-Id`
- Upsert behavior ensuring single document per content item
- Guest-to-user study history migration on login

---

## ⚙️ Environment Variables (`backend/.env`)

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/edupi
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# Cloudflare R2 Storage (S3-compatible)
R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=edupi-notes
R2_PUBLIC_URL=https://pub-your-r2-id.r2.dev

CLIENT_URL=http://localhost:5173
```
