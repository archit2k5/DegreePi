import React from 'react';
import { FileText, Download, ExternalLink, User, BookOpen, Layers } from 'lucide-react';

export function NotesCatalog({ notes, loading, onOpenNote }) {
  if (loading) {
    return (
      <div style={{ padding: '60px 0', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--brand-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Loading notes & documents...</p>
      </div>
    );
  }

  if (!notes || notes.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', margin: '40px 0' }}>
        <FileText size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
        <h3 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '8px' }}>No notes found</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
          No study notes or documents match your search criteria.
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: '30px 0 60px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {notes.map((note) => (
          <div
            key={note._id}
            className="glass-card"
            style={{
              padding: '20px',
              borderRadius: '14px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-brand" style={{ fontSize: '0.72rem' }}>
                  {note.courseId?.code || 'Course Note'}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  PDF Document
                </span>
              </div>

              <h4
                style={{
                  fontSize: '1.05rem',
                  color: '#fff',
                  lineHeight: 1.3,
                  cursor: 'pointer',
                  marginBottom: '6px',
                }}
                onClick={() => onOpenNote(note)}
              >
                {note.title}
              </h4>

              {note.courseId?.title && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <BookOpen size={13} />
                  <span>{note.courseId.title}</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {note.uploadedBy ? `By ${note.uploadedBy.name}` : 'Faculty Note'}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => onOpenNote(note)}
                  className="btn btn-primary btn-sm"
                >
                  <span>Read Note</span>
                </button>
                <a
                  href={note.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm btn-icon"
                  title="Direct R2 Download"
                >
                  <Download size={14} />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
