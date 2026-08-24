import React, { useState } from 'react';
import { useCollege } from '../context/CollegeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  GraduationCap,
  ChevronDown,
  BookOpen,
  Video,
  FileText,
  Clock,
  Upload,
  LogIn,
  LogOut,
  User,
  ShieldCheck,
  Building2,
  Sparkles,
} from 'lucide-react';

export function Navbar({
  activeTab,
  setActiveTab,
  onOpenActivity,
  onOpenUpload,
  onOpenAuth,
}) {
  const { colleges, currentCollege, selectCollege } = useCollege();
  const { user, logout, isAuthenticated, isInstructorOrAdmin } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="glass-panel" style={{ position: 'sticky', top: 0, zIndex: 50, borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        
        {/* Brand & College Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            onClick={() => setActiveTab('courses')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'var(--brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px var(--brand-glow)',
                color: '#fff',
              }}
            >
              <GraduationCap size={24} />
            </div>
            <div>
              <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.03em' }}>
                DegreePi
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  display: 'block',
                  color: 'var(--text-secondary)',
                  marginTop: '-4px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Open Academic Hub
              </span>
            </div>
          </div>

          {/* College Switcher Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="btn btn-secondary btn-sm"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {currentCollege?.branding?.logoUrl ? (
                <img
                  src={currentCollege.branding.logoUrl}
                  alt={currentCollege.name}
                  style={{ width: '18px', height: '18px', objectFit: 'contain' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <Building2 size={16} color="var(--brand-accent)" />
              )}
              <span style={{ fontWeight: 600, maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentCollege?.name || 'Select College'}
              </span>
              <ChevronDown size={14} style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {dropdownOpen && (
              <div
                className="glass-panel"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  left: 0,
                  width: '300px',
                  background: '#111827',
                  boxShadow: '0 15px 30px rgba(0,0,0,0.6)',
                  padding: '8px',
                  borderRadius: '12px',
                  zIndex: 100,
                }}
              >
                <div style={{ padding: '8px 12px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Switch Campus Portal
                </div>
                {colleges.map((college) => {
                  const isSelected = college._id === currentCollege?._id;
                  return (
                    <div
                      key={college._id}
                      onClick={() => {
                        selectCollege(college);
                        setDropdownOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        background: isSelected ? 'rgba(255,255,255,0.08)' : 'transparent',
                        borderLeft: isSelected ? `3px solid ${college.branding?.primaryColor || 'var(--brand-primary)'}` : '3px solid transparent',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {college.branding?.logoUrl ? (
                          <img
                            src={college.branding.logoUrl}
                            alt=""
                            style={{ width: '22px', height: '22px', objectFit: 'contain' }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          <Building2 size={18} color="var(--text-secondary)" />
                        )}
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem', color: isSelected ? '#fff' : 'var(--text-primary)' }}>
                            {college.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {college.stats ? `${college.stats.courses} courses • ${college.stats.notes} notes` : college.slug.toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Center Nav tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('courses')}
            className={`btn btn-sm ${activeTab === 'courses' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <BookOpen size={16} />
            <span>Courses</span>
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`btn btn-sm ${activeTab === 'notes' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <FileText size={16} />
            <span>Notes</span>
          </button>
          <button
            onClick={() => setActiveTab('lectures')}
            className={`btn btn-sm ${activeTab === 'lectures' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Video size={16} />
            <span>Lectures</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Continue Learning / Activity Button */}
          <button
            onClick={onOpenActivity}
            className="btn btn-secondary btn-sm"
            title="View recent notes & videos"
          >
            <Clock size={16} color="var(--brand-accent)" />
            <span>My Activity</span>
          </button>

          {/* Instructor Upload Button */}
          {isInstructorOrAdmin && (
            <button
              onClick={onOpenUpload}
              className="btn btn-sm"
              style={{ background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-accent))', color: '#fff' }}
            >
              <Upload size={16} />
              <span>Upload Content</span>
            </button>
          )}

          {/* User Auth Info / Login */}
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px' }}
              >
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: 'var(--brand-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</span>
                <span className={`badge badge-${user.role}`} style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
                  {user.role}
                </span>
              </button>

              {userMenuOpen && (
                <div
                  className="glass-panel"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: '220px',
                    background: '#111827',
                    padding: '8px',
                    borderRadius: '12px',
                    boxShadow: '0 15px 30px rgba(0,0,0,0.6)',
                    zIndex: 100,
                  }}
                >
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.email}</div>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                    }}
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', justifyContent: 'flex-start', color: '#f87171' }}
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={onOpenAuth} className="btn btn-primary btn-sm">
              <LogIn size={16} />
              <span>Sign In / Join</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
