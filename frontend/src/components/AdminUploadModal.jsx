import React, { useState, useEffect } from 'react';
import { apiRequest, uploadFileDirectToR2 } from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCollege } from '../context/CollegeContext.jsx';
import {
  X,
  Upload,
  FileText,
  Video,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Plus,
  Loader2,
  CloudUpload,
} from 'lucide-react';

export function AdminUploadModal({ onClose, onContentUploaded }) {
  const { user } = useAuth();
  const { currentCollege } = useCollege();
  const [activeTab, setActiveTab] = useState('note'); // 'note' | 'lecture' | 'course'
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCourseId, setNoteCourseId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Lecture form state
  const [lectureTitle, setLectureTitle] = useState('');
  const [lectureCourseId, setLectureCourseId] = useState('');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(1800);
  const [lectureDesc, setLectureDesc] = useState('');

  // Course form state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseDept, setCourseDept] = useState('Computer Science');
  const [courseDesc, setCourseDesc] = useState('');

  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // Fetch courses for user's college
  useEffect(() => {
    async function loadCollegeCourses() {
      try {
        setLoadingCourses(true);
        const collegeId = user?.collegeId?._id || user?.collegeId || currentCollege?._id;
        if (!collegeId) return;

        const data = await apiRequest(`/api/courses?collegeId=${collegeId}`);
        setCourses(data.courses || []);
        if (data.courses?.length > 0) {
          setNoteCourseId(data.courses[0]._id);
          setLectureCourseId(data.courses[0]._id);
        }
      } catch (err) {
        console.error('Failed to load instructor courses:', err);
      } finally {
        setLoadingCourses(false);
      }
    }
    loadCollegeCourses();
  }, [user, currentCollege]);

  // Handle direct R2 Note Upload
  const handleUploadNote = async (e) => {
    e.preventDefault();
    if (!noteTitle || !noteCourseId || !selectedFile) {
      setErrorMessage('Please provide a title, select a course, and choose a PDF file.');
      return;
    }

    try {
      setIsUploading(true);
      setErrorMessage(null);
      setStatusMessage('Requesting short-lived presigned upload URL from Cloudflare R2...');

      // 1. Get Presigned PUT URL
      const presignData = await apiRequest('/api/uploads/presigned-url', {
        method: 'POST',
        body: JSON.stringify({
          fileName: selectedFile.name,
          fileType: selectedFile.type || 'application/pdf',
        }),
      });

      setStatusMessage('Uploading file directly to Cloudflare R2 bucket (bypassing application server)...');

      // 2. Direct browser-to-R2 upload with progress tracking
      await uploadFileDirectToR2(presignData.uploadUrl, selectedFile, (pct) => {
        setUploadProgress(pct);
      });

      setStatusMessage('Direct storage upload completed! Registering note metadata in database...');

      // 3. Register note metadata with R2 publicUrl
      await apiRequest('/api/notes', {
        method: 'POST',
        body: JSON.stringify({
          title: noteTitle,
          courseId: noteCourseId,
          fileUrl: presignData.publicUrl,
          fileType: selectedFile.type || 'application/pdf',
          fileSize: selectedFile.size,
        }),
      });

      setStatusMessage('✅ Note successfully published to campus catalog!');
      setNoteTitle('');
      setSelectedFile(null);
      setUploadProgress(0);
      if (onContentUploaded) onContentUploaded();
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      console.error('Upload note error:', err);
      setErrorMessage(err.message || 'Failed to upload note');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Add YouTube Lecture
  const handleAddLecture = async (e) => {
    e.preventDefault();
    if (!lectureTitle || !lectureCourseId || !youtubeInput) {
      setErrorMessage('Please fill in lecture title, course, and YouTube link.');
      return;
    }

    try {
      setIsUploading(true);
      setErrorMessage(null);
      setStatusMessage('Saving lecture...');

      await apiRequest('/api/lectures', {
        method: 'POST',
        body: JSON.stringify({
          title: lectureTitle,
          courseId: lectureCourseId,
          youtubeUrlOrId: youtubeInput,
          durationSeconds: Number(durationSeconds) || 0,
          description: lectureDesc,
        }),
      });

      setStatusMessage('✅ Video lecture successfully published!');
      setLectureTitle('');
      setYoutubeInput('');
      setLectureDesc('');
      if (onContentUploaded) onContentUploaded();
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to add lecture');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Create Course
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!courseTitle || !courseDept) {
      setErrorMessage('Course title and department are required.');
      return;
    }

    try {
      setIsUploading(true);
      setErrorMessage(null);
      setStatusMessage('Creating curriculum course...');

      const data = await apiRequest('/api/courses', {
        method: 'POST',
        body: JSON.stringify({
          title: courseTitle,
          code: courseCode,
          department: courseDept,
          description: courseDesc,
        }),
      });

      setStatusMessage('✅ New course created successfully!');
      setCourses((prev) => [...prev, data.course]);
      setNoteCourseId(data.course._id);
      setLectureCourseId(data.course._id);
      setCourseTitle('');
      setCourseCode('');
      setCourseDesc('');
      if (onContentUploaded) onContentUploaded();
      setActiveTab('note');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to create course');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#111827',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-accent))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <Upload size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#fff' }}>Instructor Upload Center</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Publishing for: {user?.collegeId?.name || currentCollege?.name || 'Your College'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-secondary btn-icon btn-sm">
            <X size={16} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.02)' }}>
          <button
            onClick={() => { setActiveTab('note'); setErrorMessage(null); setStatusMessage(null); }}
            style={{
              flex: 1,
              padding: '14px',
              border: 'none',
              background: activeTab === 'note' ? 'rgba(255,255,255,0.08)' : 'transparent',
              borderBottom: activeTab === 'note' ? '2px solid var(--brand-primary)' : '2px solid transparent',
              color: activeTab === 'note' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <FileText size={16} color="#34d399" />
            <span>Upload PDF Note (R2)</span>
          </button>

          <button
            onClick={() => { setActiveTab('lecture'); setErrorMessage(null); setStatusMessage(null); }}
            style={{
              flex: 1,
              padding: '14px',
              border: 'none',
              background: activeTab === 'lecture' ? 'rgba(255,255,255,0.08)' : 'transparent',
              borderBottom: activeTab === 'lecture' ? '2px solid var(--brand-primary)' : '2px solid transparent',
              color: activeTab === 'lecture' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <Video size={16} color="#f87171" />
            <span>Add YouTube Lecture</span>
          </button>

          <button
            onClick={() => { setActiveTab('course'); setErrorMessage(null); setStatusMessage(null); }}
            style={{
              flex: 1,
              padding: '14px',
              border: 'none',
              background: activeTab === 'course' ? 'rgba(255,255,255,0.08)' : 'transparent',
              borderBottom: activeTab === 'course' ? '2px solid var(--brand-primary)' : '2px solid transparent',
              color: activeTab === 'course' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <BookOpen size={16} color="var(--brand-accent)" />
            <span>New Course</span>
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px' }}>
          {errorMessage && (
            <div
              style={{
                padding: '12px 16px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#fca5a5',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '20px',
              }}
            >
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div
              style={{
                padding: '12px 16px',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '8px',
                color: '#6ee7b7',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '20px',
              }}
            >
              <CheckCircle size={16} />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* TAB 1: NOTE DIRECT R2 UPLOAD */}
          {activeTab === 'note' && (
            <form onSubmit={handleUploadNote} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Target Course
                </label>
                {courses.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: '#fca5a5' }}>
                    No courses found for your college. Please create a course first.
                  </div>
                ) : (
                  <select
                    className="input-field"
                    value={noteCourseId}
                    onChange={(e) => setNoteCourseId(e.target.value)}
                    required
                  >
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.code ? `[${c.code}] ` : ''}{c.title} ({c.department})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Note Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lecture 4: Asymptotic Notations & Recurrence Trees"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  PDF Document File (Direct R2 S3 Upload)
                </label>
                <div
                  style={{
                    border: '2px dashed var(--border-focus)',
                    borderRadius: '12px',
                    padding: '24px',
                    textAlign: 'center',
                    background: 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                  }}
                  onClick={() => document.getElementById('note-file-input').click()}
                >
                  <CloudUpload size={32} color="var(--brand-accent)" style={{ margin: '0 auto 8px' }} />
                  {selectedFile ? (
                    <div>
                      <span style={{ fontWeight: 600, color: '#fff' }}>{selectedFile.name}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for direct upload
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontWeight: 600, color: '#fff' }}>Click to select PDF file</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Streams directly from your browser to Cloudflare R2 bucket
                      </div>
                    </div>
                  )}
                  <input
                    id="note-file-input"
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
                    }}
                  />
                </div>
              </div>

              {/* Progress bar during direct PUT */}
              {isUploading && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    <span>Streaming directly to R2...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${uploadProgress}%`, height: '100%', background: 'var(--brand-primary)', transition: 'width 0.2s' }} />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isUploading || courses.length === 0}
                className="btn btn-primary"
                style={{ marginTop: '8px' }}
              >
                {isUploading ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Uploading Directly to R2...</span>
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    <span>Publish Note to Cloudflare R2</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 2: YOUTUBE LECTURE */}
          {activeTab === 'lecture' && (
            <form onSubmit={handleAddLecture} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Target Course
                </label>
                <select
                  className="input-field"
                  value={lectureCourseId}
                  onChange={(e) => setLectureCourseId(e.target.value)}
                  required
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.code ? `[${c.code}] ` : ''}{c.title} ({c.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Lecture Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lecture 1: Introduction to Peak Finding & Analysis"
                  value={lectureTitle}
                  onChange={(e) => setLectureTitle(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  YouTube URL or Video ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. https://www.youtube.com/watch?v=HtSuA80QTyo or HtSuA80QTyo"
                  value={youtubeInput}
                  onChange={(e) => setYoutubeInput(e.target.value)}
                  className="input-field"
                  required
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                  Stores only video ID and streams via official YouTube IFrame API (no re-hosting).
                </span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Description / Topic Summary (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Summary of concepts covered in this lecture..."
                  value={lectureDesc}
                  onChange={(e) => setLectureDesc(e.target.value)}
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={isUploading || courses.length === 0}
                className="btn btn-primary"
                style={{ marginTop: '8px' }}
              >
                {isUploading ? 'Publishing Lecture...' : 'Add Video Lecture'}
              </button>
            </form>
          )}

          {/* TAB 3: CREATE COURSE */}
          {activeTab === 'course' && (
            <form onSubmit={handleCreateCourse} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Course Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 6.006"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Department
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={courseDept}
                    onChange={(e) => setCourseDept(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Course Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Introduction to Algorithms"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Course Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Overview of syllabus, prerequisites, and learning outcomes..."
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={isUploading}
                className="btn btn-primary"
                style={{ marginTop: '8px' }}
              >
                {isUploading ? 'Creating Course...' : 'Create Course'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
