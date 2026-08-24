import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB } from './config/db.js';
import { College } from './models/College.js';
import { User } from './models/User.js';
import { Course } from './models/Course.js';
import { Note } from './models/Note.js';
import { Lecture } from './models/Lecture.js';
import { UserActivity } from './models/UserActivity.js';
import { generateUploadUrl } from './config/r2.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  console.log('\n🚀 Starting EDUPI Backend Test Suite...\n');
  await connectDB();

  // Clean test state
  await Promise.all([
    College.deleteMany({}),
    User.deleteMany({}),
    Course.deleteMany({}),
    Note.deleteMany({}),
    Lecture.deleteMany({}),
    UserActivity.deleteMany({}),
  ]);

  try {
    // 1. Create Colleges
    console.log('--- 1. Multi-Tenant College Setup ---');
    const mit = await College.create({
      name: 'MIT',
      slug: 'mit',
      branding: { primaryColor: '#A31F34', accentColor: '#4b5563' },
    });
    const stanford = await College.create({
      name: 'Stanford',
      slug: 'stanford',
      branding: { primaryColor: '#8C1515', accentColor: '#007C92' },
    });
    assert(mit._id && stanford._id, 'Colleges created successfully with slugs and branding');

    // 2. Multi-Tenant Courses
    console.log('\n--- 2. Scoped Courses Creation ---');
    const mitCourse = await Course.create({
      title: 'Algorithms',
      code: '6.006',
      department: 'Computer Science',
      collegeId: mit._id,
    });
    const stanfordCourse = await Course.create({
      title: 'Machine Learning',
      code: 'CS229',
      department: 'Computer Science',
      collegeId: stanford._id,
    });

    const mitQuery = await Course.find({ collegeId: mit._id });
    const stanfordQuery = await Course.find({ collegeId: stanford._id });
    assert(mitQuery.length === 1 && mitQuery[0].code === '6.006', 'MIT courses strictly scoped');
    assert(stanfordQuery.length === 1 && stanfordQuery[0].code === 'CS229', 'Stanford courses strictly scoped');

    // 3. User Roles and Authentication
    console.log('\n--- 3. Users & Roles ---');
    const hashedPass = await bcrypt.hash('password123', 10);
    const instructor = await User.create({
      name: 'Prof. Demaine',
      email: 'instructor@mit.edu',
      passwordHash: hashedPass,
      role: 'instructor',
      collegeId: mit._id,
    });
    const isPasswordValid = await instructor.comparePassword('password123');
    assert(isPasswordValid === true, 'Bcrypt password comparison succeeds');
    assert(instructor.role === 'instructor', 'User created with instructor role');

    // 4. Notes & R2 S3 Presigned URL
    console.log('\n--- 4. Cloudflare R2 Uploads & Notes ---');
    const uploadMeta = await generateUploadUrl({
      fileName: 'algorithms_lecture1.pdf',
      fileType: 'application/pdf',
      collegeSlug: mit.slug,
    });
    assert(uploadMeta.uploadUrl.length > 0, 'Presigned PUT upload URL generated');
    assert(uploadMeta.publicUrl.includes('algorithms_lecture1.pdf'), 'Public CDN URL generated for browser');

    const note = await Note.create({
      title: 'Peak Finding Notes',
      collegeId: mit._id,
      courseId: mitCourse._id,
      fileUrl: uploadMeta.publicUrl,
      fileType: 'application/pdf',
      uploadedBy: instructor._id,
    });
    assert(note.fileUrl.startsWith('http'), 'Note points directly to public R2/CDN object URL (no bytes in DB)');

    // 5. YouTube Video Lectures
    console.log('\n--- 5. YouTube Video Lectures ---');
    const lecture = await Lecture.create({
      title: 'Lec 1: Peak Finding',
      collegeId: mit._id,
      courseId: mitCourse._id,
      youtubeVideoId: 'HtSuA80QTyo',
      durationSeconds: 3180,
    });
    assert(lecture.youtubeVideoId === 'HtSuA80QTyo', 'Lecture stores only YouTube video ID (no re-hosting)');

    // 6. Anonymous Activity Tracking (Upsert Pattern)
    console.log('\n--- 6. Anonymous Activity Tracking & Upsert ---');
    const guestAnonId = 'anon-uuid-test-12345';

    // First heartbeat: 25% progress
    const act1 = await UserActivity.findOneAndUpdate(
      { anonId: guestAnonId, contentId: lecture._id },
      {
        $set: {
          collegeId: mit._id,
          contentType: 'lecture',
          progressPercent: 25,
          status: 'in_progress',
          lastAccessedAt: new Date(),
          anonId: guestAnonId,
          userId: null,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    assert(act1.progressPercent === 25, 'Guest activity recorded anonymously');

    // Second heartbeat: 80% progress
    const act2 = await UserActivity.findOneAndUpdate(
      { anonId: guestAnonId, contentId: lecture._id },
      {
        $set: {
          progressPercent: 80,
          status: 'in_progress',
          lastAccessedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    const totalAnonDocs = await UserActivity.countDocuments({ anonId: guestAnonId });
    assert(totalAnonDocs === 1, 'Upsert ensured EXACTLY 1 document exists for (anonId, contentId)');
    assert(act2.progressPercent === 80, 'Progress updated in-place to 80%');

    // 7. Post-Login Activity Merge
    console.log('\n--- 7. Guest-to-User Activity Merge on Signup/Login ---');
    const studentUser = await User.create({
      name: 'Bob Student',
      email: 'bob@mit.edu',
      passwordHash: hashedPass,
      role: 'student',
      collegeId: mit._id,
    });

    // Run merge logic
    const anonActivities = await UserActivity.find({ anonId: guestAnonId });
    for (const a of anonActivities) {
      a.userId = studentUser._id;
      a.anonId = null;
      await a.save();
    }

    const mergedCheck = await UserActivity.find({ userId: studentUser._id });
    const remainingAnon = await UserActivity.countDocuments({ anonId: guestAnonId });

    assert(mergedCheck.length === 1 && mergedCheck[0].progressPercent === 80, 'Guest activity successfully merged to user');
    assert(remainingAnon === 0, 'Anonymous records successfully reassigned/cleared');

    console.log('\n========================================');
    console.log(`Test Suite Summary: ${passed} passed, ${failed} failed.`);
    console.log('========================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test Suite Error:', err);
    process.exit(1);
  }
}

runTests();
