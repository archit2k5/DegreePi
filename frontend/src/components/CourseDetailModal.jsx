import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api.js';
import {
  X,
  BookOpen,
  FileText,
  Video,
  Download,
  Play,
  Clock,
  User,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export function CourseDetailModal({
  course,
  onClose,
  onOpenNote,
  onOpenLecture,
  onOpenUpload,
}) {
  const [activeTab, setActiveTab] = useState('notes');
  const [notes, setNotes] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!course?._id) return;
    async function loadCourseContent() {
      try {
        setLoading(true);
        const data = await apiRequest(`/api/courses/${course._id}`);
        setNotes(data.notes || []);
        setLectures(data.lectures || []);
      } catch (err) {
        console.error('Failed to load course details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCourseContent();
  }, [course]);

  if (!course) return null;

  function formatDuration(seconds) {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs > 0 ? `${secs}s` : ''}`;
  }

  function formatFileSize(bytes) {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '850px', maxHeight: '88vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '24px 28px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            position: 'relative',
          }}
        >
          <button
            onClick={onClose}
            className="btn btn-secondary btn-icon"
            style={{ position: 'absolute', right: '20px', top: '20px' }}
          >
            <X size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                fontFamily: 'Outfit',
                fontWeight: 700,
                fontSize: '0.85rem',
                padding: '3px 10px',
                borderRadius: '6px',
                background: 'var(--brand-glow)',
                color: '#fff',
                border: '1px solid var(--brand-primary)',
              }}
            >
              {course.code || 'COURSE'}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {course.department}
            </span>
          </div>

          <h2 style={{ fontSize: '1.75rem', color: '#ffffff', lineHeight: 1.2 }}>
            {course.title}
          </h2>
          {course.description && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '8px', lineHeight: 1.5 }}>
              {course.description}
            </p>
          )}

          {/* Sub Tabs */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button
              onClick={() => setActiveTab('notes')}
              className={`btn btn-sm ${activeTab === 'notes' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '8px', padding: '8px 16px' }}
            >
              <FileText size={16} />
              <span>Notes & Documents ({notes.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('lectures')}
              className={`btn btn-sm ${activeTab === 'lectures' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '8px', padding: '8px 16px' }}
            >
              <Video size={16} />
              <span>Video Lectures ({lectures.length})</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px 28px', minHeight: '260px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ display: 'inline-block', width: '32px', height: '32px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--brand-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              <p style={{ marginTop: '12px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading course materials...</p>
            </div>
          ) : (
            <>
              {/* NOTES TAB */}
              {activeTab === 'notes' && (
                <div>
                  {notes.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
                      <FileText size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
                      <p>No study notes uploaded yet for this course.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {notes.map((note) => (
                        <div
                          key={note._id}
                          className="glass-card"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '16px 20px',
                            borderRadius: '12px',
                            gap: '16px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '10px',
                                background: 'rgba(16, 185, 129, 0.12)',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#34d399',
                                flexShrink: 0,
                              }}
                            >
                              <FileText size={20} />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <h4
                                style={{
                                  fontSize: '1rem',
                                  color: '#fff',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  cursor: 'pointer',
                                }}
                                onClick={() => onOpenNote(note)}
                              >
                                {note.title}
                              </h4>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                                <span>PDF Document</span>
                                {note.fileSize > 0 && <span>• {formatFileSize(note.fileSize)}</span>}
                                {note.uploadedBy && <span>• Uploaded by {note.uploadedBy.name}</span>}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                            <button
                              onClick={() => onOpenNote(note)}
                              className="btn btn-primary btn-sm"
                            >
                              <span>Read / View</span>
                            </button>
                            <a
                              href={note.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-secondary btn-sm btn-icon"
                              title="Direct R2 Download"
                            >
                              <Download size={15} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* LECTURES TAB */}
              {activeTab === 'lectures' && (
                <div>
                  {lectures.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
                      <Video size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
                      <p>No video lectures published yet for this course.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {lectures.map((lecture, idx) => (
                        <div
                          key={lecture._id}
                          className="glass-card"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '14px 18px',
                            borderRadius: '12px',
                            gap: '16px',
                            cursor: 'pointer',
                          }}
                          onClick={() => onOpenLecture(lecture)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
                            {/* Thumbnail preview */}
                            <div
                              style={{
                                width: '100px',
                                height: '56px',
                                borderRadius: '8px',
                                overflow: 'hidden',
                                position: 'relative',
                                background: '#000',
                                flexShrink: 0,
                              }}
                            >
                              <img
                                src={`https://img.youtube.com/vi/${lecture.youtubeVideoId}/hqdefault.jpg`}
                                alt={lecture.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                              <div
                                style={{
                                  position: 'absolute',
                                  inset: 0,
                                  background: 'rgba(0,0,0,0.3)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Play size={16} color="#fff" fill="#fff" />
                              </div>
                            </div>

                            <div style={{ minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span className="badge badge-brand" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                                  Lecture {lecture.order || idx + 1}
                                </span>
                              </div>
                              <h4
                                style={{
                                  fontSize: '0.98rem',
                                  color: '#fff',
                                  marginTop: '3px',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {lecture.title}
                              </h4>
                              {lecture.durationSeconds > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                  <Clock size={12} />
                                  <span>{formatDuration(lecture.durationSeconds)}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <button className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                            <Play size={14} fill="#fff" />
                            <span>Watch</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
