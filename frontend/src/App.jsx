import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CollegeProvider, useCollege } from './context/CollegeContext.jsx';
import { apiRequest } from './utils/api.js';

import { Navbar } from './components/Navbar.jsx';
import { CollegeHero } from './components/CollegeHero.jsx';
import { CourseCatalog } from './components/CourseCatalog.jsx';
import { NotesCatalog } from './components/NotesCatalog.jsx';
import { LecturesCatalog } from './components/LecturesCatalog.jsx';
import { CourseDetailModal } from './components/CourseDetailModal.jsx';
import { NoteViewerModal } from './components/NoteViewerModal.jsx';
import { LecturePlayerModal } from './components/LecturePlayerModal.jsx';
import { ActivityDrawer } from './components/ActivityDrawer.jsx';
import { AdminUploadModal } from './components/AdminUploadModal.jsx';
import { AuthModal } from './components/AuthModal.jsx';

import { Sparkles, X, CheckCircle, GraduationCap, ShieldCheck } from 'lucide-react';

function MainApp() {
  const { currentCollege, loading: collegeLoading } = useCollege();
  const { migrationNotice, clearNotification } = useAuth();

  const [activeTab, setActiveTab] = useState('courses'); // 'courses' | 'notes' | 'lectures'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');

  // Catalog data
  const [courses, setCourses] = useState([]);
  const [notes, setNotes] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Modals state
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeNote, setActiveNote] = useState(null);
  const [activeLecture, setActiveLecture] = useState(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  // Load content for active college
  const loadCollegeContent = async () => {
    if (!currentCollege?._id) return;
    try {
      setLoadingData(true);

      const params = new URLSearchParams();
      params.append('collegeId', currentCollege._id);
      if (selectedDepartment) params.append('department', selectedDepartment);
      if (searchQuery) params.append('search', searchQuery);

      const [coursesRes, notesRes, lecturesRes] = await Promise.all([
        apiRequest(`/api/courses?${params.toString()}`),
        apiRequest(`/api/notes?${params.toString()}`),
        apiRequest(`/api/lectures?${params.toString()}`),
      ]);

      setCourses(coursesRes.courses || []);
      setNotes(notesRes.notes || []);
      setLectures(lecturesRes.lectures || []);

      // Extract unique departments from all courses of this college
      const allDepts = Array.from(
        new Set((coursesRes.courses || []).map((c) => c.department).filter(Boolean))
      );
      if (allDepts.length > 0) {
        setDepartments(allDepts);
      }
    } catch (err) {
      console.error('Failed to load campus content:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadCollegeContent();
  }, [currentCollege, selectedDepartment, searchQuery]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Migration Notice Banner */}
      {migrationNotice && (
        <div
          style={{
            background: 'linear-gradient(90deg, #059669, #10B981)',
            color: '#fff',
            padding: '10px 20px',
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
            zIndex: 100,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} />
            <span style={{ fontWeight: 600 }}>{migrationNotice.message}</span>
          </div>
          <button
            onClick={clearNotification}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenActivity={() => setActivityOpen(true)}
        onOpenUpload={() => setUploadOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {/* College Hero / Banner */}
      <CollegeHero
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedDepartment={selectedDepartment}
        setSelectedDepartment={setSelectedDepartment}
        departments={departments}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        <div className="container">
          {activeTab === 'courses' && (
            <CourseCatalog
              courses={courses}
              loading={loadingData}
              onSelectCourse={(course) => setSelectedCourse(course)}
              onOpenNote={(note) => setActiveNote(note)}
              onOpenLecture={(lecture) => setActiveLecture(lecture)}
            />
          )}

          {activeTab === 'notes' && (
            <NotesCatalog
              notes={notes}
              loading={loadingData}
              onOpenNote={(note) => setActiveNote(note)}
            />
          )}

          {activeTab === 'lectures' && (
            <LecturesCatalog
              lectures={lectures}
              loading={loadingData}
              onOpenLecture={(lecture) => setActiveLecture(lecture)}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
          onOpenNote={(note) => setActiveNote(note)}
          onOpenLecture={(lecture) => setActiveLecture(lecture)}
          onOpenUpload={() => setUploadOpen(true)}
        />
      )}

      {activeNote && (
        <NoteViewerModal
          note={activeNote}
          onClose={() => setActiveNote(null)}
          onActivityUpdated={loadCollegeContent}
        />
      )}

      {activeLecture && (
        <LecturePlayerModal
          lecture={activeLecture}
          onClose={() => setActiveLecture(null)}
          onActivityUpdated={loadCollegeContent}
        />
      )}

      <ActivityDrawer
        isOpen={activityOpen}
        onClose={() => setActivityOpen(false)}
        onOpenNote={(note) => setActiveNote(note)}
        onOpenLecture={(lecture) => setActiveLecture(lecture)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {uploadOpen && (
        <AdminUploadModal
          onClose={() => setUploadOpen(false)}
          onContentUploaded={loadCollegeContent}
        />
      )}

      {authOpen && (
        <AuthModal
          isOpen={authOpen}
          onClose={() => setAuthOpen(false)}
        />
      )}

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '30px 0',
          background: 'rgba(17, 24, 39, 0.8)',
          marginTop: '40px',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GraduationCap size={20} color="var(--brand-primary)" />
            <span style={{ fontWeight: 700, color: '#fff' }}>EDUPI</span>
            <span>— Multi-College Academic Network</span>
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Architecture: Cloudflare R2 Direct Storage + YouTube IFrame API</span>
            <span>•</span>
            <span>Multi-Tenant DB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <CollegeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </CollegeProvider>
  );
}
