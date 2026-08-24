import React from 'react';
import { useCollege } from '../context/CollegeContext.jsx';
import { BookOpen, FileText, Video, Search, Sparkles, Building2 } from 'lucide-react';

export function CollegeHero({ searchQuery, setSearchQuery, selectedDepartment, setSelectedDepartment, departments = [] }) {
  const { currentCollege } = useCollege();

  if (!currentCollege) return null;

  const { name, branding, stats = { courses: 0, notes: 0, lectures: 0 } } = currentCollege;

  return (
    <section
      style={{
        position: 'relative',
        padding: '40px 0 30px',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, transparent 100%)',
      }}
    >
      <div className="container">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Header Row */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
              {branding?.logoUrl ? (
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: '#ffffff',
                    padding: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  }}
                >
                  <img
                    src={branding.logoUrl}
                    alt={name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    onError={(e) => { e.target.parentElement.style.display = 'none'; }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'var(--brand-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Building2 size={32} color="#fff" />
                </div>
              )}

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span className="badge badge-brand" style={{ background: 'var(--brand-glow)', color: '#fff', border: '1px solid var(--brand-primary)' }}>
                    Campus Portal
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Open Public Access
                  </span>
                </div>
                <h1 style={{ fontSize: '2.2rem', lineHeight: 1.1, color: '#ffffff' }}>
                  {name}
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px', fontStyle: 'italic' }}>
                  "{branding?.tagline || 'Open Learning for Everyone'}"
                </p>
              </div>
            </div>

            {/* Counters */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div className="glass-panel" style={{ padding: '10px 18px', textAlign: 'center', minWidth: '100px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--brand-accent)' }}>
                  <BookOpen size={16} />
                  <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.4rem', color: '#fff' }}>
                    {stats.courses || 0}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Courses</div>
              </div>

              <div className="glass-panel" style={{ padding: '10px 18px', textAlign: 'center', minWidth: '100px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#34d399' }}>
                  <FileText size={16} />
                  <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.4rem', color: '#fff' }}>
                    {stats.notes || 0}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Notes & PDFs</div>
              </div>

              <div className="glass-panel" style={{ padding: '10px 18px', textAlign: 'center', minWidth: '100px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#f87171' }}>
                  <Video size={16} />
                  <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.4rem', color: '#fff' }}>
                    {stats.lectures || 0}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Video Lectures</div>
              </div>
            </div>
          </div>

          {/* Search & Department Filters */}
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1', minWidth: '280px' }}>
              <Search
                size={18}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                placeholder="Search courses, topics, note titles, or lectures..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '42px', height: '44px', background: '#111827', borderRadius: '10px' }}
              />
            </div>

            {/* Department Pills */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              <button
                onClick={() => setSelectedDepartment('')}
                className={`btn btn-sm ${!selectedDepartment ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '20px' }}
              >
                All Departments
              </button>
              {departments.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDepartment(selectedDepartment === dept ? '' : dept)}
                  className={`btn btn-sm ${selectedDepartment === dept ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ borderRadius: '20px' }}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
