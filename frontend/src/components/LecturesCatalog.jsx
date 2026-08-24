import React from 'react';
import { Video, Play, Clock, BookOpen, Layers } from 'lucide-react';

export function LecturesCatalog({ lectures, loading, onOpenLecture }) {
  if (loading) {
    return (
      <div style={{ padding: '60px 0', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--brand-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Loading video lectures...</p>
      </div>
    );
  }

  if (!lectures || lectures.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', margin: '40px 0' }}>
        <Video size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
        <h3 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '8px' }}>No lectures found</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
          No YouTube video lectures match your filter.
        </p>
      </div>
    );
  }

  function formatDuration(seconds) {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs > 0 ? `${secs}s` : ''}`;
  }

  return (
    <div style={{ padding: '30px 0 60px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
        {lectures.map((lecture) => (
          <div
            key={lecture._id}
            className="glass-card"
            style={{
              borderRadius: '16px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
            onClick={() => onOpenLecture(lecture)}
          >
            {/* YouTube Thumbnail */}
            <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', background: '#000' }}>
              <img
                src={`https://img.youtube.com/vi/${lecture.youtubeVideoId}/hqdefault.jpg`}
                alt={lecture.title}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0,0,0,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.7)',
                    backdropFilter: 'blur(4px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Play size={20} color="#fff" fill="#fff" style={{ marginLeft: '2px' }} />
                </div>
              </div>

              {lecture.durationSeconds > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    background: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(4px)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.72rem',
                    color: '#fff',
                    fontWeight: 600,
                  }}
                >
                  {formatDuration(lecture.durationSeconds)}
                </div>
              )}
            </div>

            {/* Body */}
            <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="badge badge-brand" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                    {lecture.courseId?.code || 'Lecture'}
                  </span>
                  {lecture.courseId?.title && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {lecture.courseId.title}
                    </span>
                  )}
                </div>

                <h4
                  style={{
                    fontSize: '1rem',
                    color: '#fff',
                    lineHeight: 1.3,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {lecture.title}
                </h4>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  YouTube Stream Embed
                </span>
                <span className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
                  Watch Lecture
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
