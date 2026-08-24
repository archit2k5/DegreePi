import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api.js';

const CollegeContext = createContext(null);

export function CollegeProvider({ children }) {
  const [colleges, setColleges] = useState([]);
  const [currentCollege, setCurrentCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchColleges = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/colleges');
      setColleges(data.colleges || []);

      // If no college selected yet or previous selection not found, default to first or MIT
      if (data.colleges && data.colleges.length > 0) {
        const savedSlug = localStorage.getItem('edupi_selected_college');
        const match =
          data.colleges.find((c) => c.slug === savedSlug) ||
          data.colleges.find((c) => c.slug === 'mit') ||
          data.colleges[0];
        setCurrentCollege(match);
      }
    } catch (err) {
      console.error('Failed to load colleges:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, []);

  // Update dynamic CSS custom properties whenever active college changes
  useEffect(() => {
    if (currentCollege?.branding) {
      const { primaryColor, accentColor } = currentCollege.branding;
      if (primaryColor) {
        document.documentElement.style.setProperty('--brand-primary', primaryColor);
      }
      if (accentColor) {
        document.documentElement.style.setProperty('--brand-accent', accentColor);
      }
    }
  }, [currentCollege]);

  const selectCollege = (collegeOrSlug) => {
    if (typeof collegeOrSlug === 'string') {
      const found = colleges.find(
        (c) => c.slug === collegeOrSlug.toLowerCase() || c._id === collegeOrSlug
      );
      if (found) {
        setCurrentCollege(found);
        localStorage.setItem('edupi_selected_college', found.slug);
      }
    } else if (collegeOrSlug && collegeOrSlug.slug) {
      setCurrentCollege(collegeOrSlug);
      localStorage.setItem('edupi_selected_college', collegeOrSlug.slug);
    }
  };

  return (
    <CollegeContext.Provider
      value={{
        colleges,
        currentCollege,
        selectCollege,
        loading,
        error,
        refreshColleges: fetchColleges,
      }}
    >
      {children}
    </CollegeContext.Provider>
  );
}

export function useCollege() {
  return useContext(CollegeContext);
}
