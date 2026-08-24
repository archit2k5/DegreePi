import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  X,
  Clock,
  BookOpen,
  FileText,
  Video,
  CheckCircle,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export function ActivityDrawer({ isOpen, onClose, onOpenNote, onOpenLecture, onOpenAuth }) {
  const { isAuthenticated, user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/activity');
      setActivities(data.activities || []);
    } catch (err) {
      console.error('Failed to load user activities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchActivities();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          maxWidth: '440px',
          background: '#0F1626',
          boxShadow: '-10px 0 35px rgba(0, 0, 0, 0.7)',
          borderLeft: '1px solid var(--border-subtle)',
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000,
          animation: 'slideLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`
          @keyframes slideLeft {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `}</style>

        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={20} color="var(--brand-accent)" />
            <h3 style={{ fontSize: '1.2rem', color: '#fff' }}>Continue Learning</h3>
          </div>
          <button onClick={onClose} className="btn btn-secondary btn-icon btn-sm">
            <X size={16} />
          </button>
        </div>

        {/* Guest Banner if not logged in */}
        {!isAuthenticated && (
          <div
            style={{
              padding: '12px 20px',
              background: 'rgba(99, 102, 241, 0.1)',
              borderBottom: '1px solid rgba(99, 102, 241, 0.2)',
              fontSize: '0.82rem',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <span style={{ fontWeight: 600, color: '#a5b4fc' }}>Guest Session: </span>
              Your progress is saved locally.
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="btn btn-sm"
              style={{
                background: 'var(--brand-accent)',
                color: '#fff',
                fontSize: '0.75rem',
                padding: '4px 10px',
              }}
            >
              Save to Account
            </button>
          </div>
        )}

        {/* Content list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div
                style={{
                  display: 'inline-block',
                  width: '30px',
                  height: '30px',
                  border: '3px solid rgba(255,255,255,0.1)',
                  borderTopColor: 'var(--brand-primary)',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <p style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Syncing your study history...
              </p>
            </div>
          ) : activities.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <Sparkles size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
              <h4 style={{ color: '#fff', marginBottom: '6px' }}>No study activity yet</h4>
              <p style={{ fontSize: '0.85rem' }}>
                Open any lecture video or PDF note to automatically track your study progress.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {activities.map((act) => {
                const item = act.content;
                if (!item) return null;

                const isNote = act.contentType === 'note';
                const isCompleted = act.status === 'completed' || act.progressPercent >= 90;

                return (
                  <div
                    key={act._id}
                    className="glass-card"
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isNote ? (
                          <FileText size={16} color="#34d399" />
                        ) : (
                          <Video size={16} color="#f87171" />
                        )}
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          {item.courseId?.code || act.collegeId?.name || (isNote ? 'Note' : 'Lecture')}
                        </span>
                      </div>

                      {isCompleted ? (
                        <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
                          <CheckCircle size={10} /> Completed
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: 'var(--brand-accent)',
                          }}
                        >
                          {act.progressPercent}%
                        </span>
                      )}
                    </div>

                    <h4
                      style={{
                        fontSize: '0.92rem',
                        color: '#fff',
                        lineHeight: 1.3,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.title}
                    </h4>

                    {/* Progress Bar */}
                    <div
                      style={{
                        width: '100%',
                        height: '4px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '2px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${act.progressPercent}%`,
                          height: '100%',
                          background: isCompleted ? 'var(--success)' : 'var(--brand-accent)',
                        }}
                      />
                    </div>

                    {/* Resume Action */}
                    <button
                      onClick={() => {
                        onClose();
                        if (isNote) {
                          onOpenNote(item);
                        } else {
                          onOpenLecture(item);
                        }
                      }}
                      className="btn btn-secondary btn-sm"
                      style={{ marginTop: '2px', width: '100%', justifyContent: 'center' }}
                    >
                      {isCompleted ? <RotateCcw size={13} /> : <Play size={13} fill="currentColor" />}
                      <span>{isCompleted ? 'Review Again' : 'Resume'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
