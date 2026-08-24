import React from 'react';
import { BookOpen, FileText, Video, ArrowRight, Layers, Sparkles } from 'lucide-react';

export function CourseCatalog({ courses, loading, onSelectCourse, onOpenNote, onOpenLecture }) {
  if (loading) {
    return (
      <div style={{ padding: '60px 0', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--brand-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Loading campus courses...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', margin: '40px 0' }}>
        <Layers size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
        <h3 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '8px' }}>No courses match your criteria</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
          Try clearing search filters or check back later as instructors upload new study materials.
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: '30px 0 60px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
        {courses.map((course) => {
          const { stats = { notes: 0, lectures: 0 } } = course;
          return (
            <div
              key={course._id}
              className="glass-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '24px',
                borderRadius: '16px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div>
                {/* Top tags */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span
                    style={{
                      fontFamily: 'Outfit',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: 'rgba(255,255,255,0.08)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {course.code || 'COURSE'}
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      background: 'rgba(99, 102, 241, 0.1)',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      border: '1px solid rgba(99, 102, 241, 0.2)',
                    }}
                  >
                    {course.department}
                  </span>
                </div>

                {/* Title & Desc */}
                <h3
                  style={{
                    fontSize: '1.25rem',
                    color: '#ffffff',
                    marginBottom: '10px',
                    lineHeight: 1.3,
                    cursor: 'pointer',
                  }}
                  onClick={() => onSelectCourse(course)}
                >
                  {course.title}
                </h3>
                <p
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    marginBottom: '20px',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {course.description || 'No description provided yet for this curriculum.'}
                </p>
              </div>

              {/* Bottom stats and action */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '12px 0',
                    borderTop: '1px solid var(--border-subtle)',
                    marginBottom: '16px',
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FileText size={15} color="#34d399" />
                    <span>{stats.notes} {stats.notes === 1 ? 'Note' : 'Notes'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Video size={15} color="#f87171" />
                    <span>{stats.lectures} {stats.lectures === 1 ? 'Lecture' : 'Lectures'}</span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectCourse(course)}
                  className="btn btn-primary"
                  style={{ width: '100%', borderRadius: '10px' }}
                >
                  <span>Explore Course Content</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
