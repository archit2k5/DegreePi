import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api.js';
import confetti from 'canvas-confetti';
import {
  X,
  Download,
  CheckCircle,
  FileText,
  Building2,
  ExternalLink,
  BookOpen,
  Sparkles,
} from 'lucide-react';

export function NoteViewerModal({ note, onClose, onActivityUpdated }) {
  const [completed, setCompleted] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    if (!note?._id) return;

    // Send initial "started" activity tracking heartbeat
    async function trackOpen() {
      try {
        await apiRequest('/api/activity/track', {
          method: 'POST',
          body: JSON.stringify({
            contentType: 'note',
            contentId: note._id,
            collegeId: note.collegeId?._id || note.collegeId,
            progressPercent: 50,
            status: 'in_progress',
          }),
        });
        if (onActivityUpdated) onActivityUpdated();
      } catch (err) {
        console.warn('Note activity tracking notice:', err.message);
      }
    }
    trackOpen();
  }, [note]);

  const handleMarkComplete = async () => {
    try {
      setTrackingLoading(true);
      await apiRequest('/api/activity/track', {
        method: 'POST',
        body: JSON.stringify({
          contentType: 'note',
          contentId: note._id,
          collegeId: note.collegeId?._id || note.collegeId,
          progressPercent: 100,
          status: 'completed',
        }),
      });
      setCompleted(true);
      if (onActivityUpdated) onActivityUpdated();

      // Trigger celebratory confetti
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (e) {}
    } catch (err) {
      console.error('Failed to complete note:', err);
    } finally {
      setTrackingLoading(false);
    }
  };

  if (!note) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '950px', height: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#111827',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#34d399',
                flexShrink: 0,
              }}
            >
              <FileText size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-brand" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                  {note.courseId?.code || 'Course Note'}
                </span>
                {note.courseId?.title && (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {note.courseId.title}
                  </span>
                )}
              </div>
              <h3
                style={{
                  fontSize: '1.1rem',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  marginTop: '2px',
                }}
              >
                {note.title}
              </h3>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <button
              onClick={handleMarkComplete}
              disabled={completed || trackingLoading}
              className={`btn btn-sm ${completed ? 'btn-secondary' : 'btn-primary'}`}
              style={{
                background: completed ? 'rgba(16, 185, 129, 0.15)' : undefined,
                color: completed ? '#6ee7b7' : undefined,
                borderColor: completed ? 'rgba(16, 185, 129, 0.4)' : undefined,
              }}
            >
              <CheckCircle size={15} />
              <span>{completed ? 'Completed' : 'Mark as Read'}</span>
            </button>

            <a
              href={note.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              download
              title="Download direct from Cloudflare R2"
            >
              <Download size={15} />
              <span>Download PDF</span>
            </a>

            <button onClick={onClose} className="btn btn-secondary btn-icon btn-sm">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* PDF / Document Viewer Frame */}
        <div style={{ flex: 1, position: 'relative', background: '#0a0d14' }}>
          <iframe
            src={note.fileUrl}
            title={note.title}
            style={{ width: '100%', height: '100%', border: 'none' }}
          />
          {/* Note download fallback bar at bottom if iframe is blocked by CORS/sameorigin */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '10px 20px',
              background: 'rgba(17, 24, 39, 0.95)',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span>Public Cloudflare R2 Object: Direct Browser CDN delivery</span>
            <a
              href={note.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--brand-accent)', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none', fontWeight: 600 }}
            >
              <span>Open in New Tab</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
