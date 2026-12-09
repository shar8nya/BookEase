import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Strictly default to 'light' (Warm Cream Canvas)
    // Clear any stale legacy 'dark' preference so the user always sees the warm cream canvas
    const stored = localStorage.getItem('bookease_theme_v2');
    return stored === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    // Purge legacy dark preference if present
    if (localStorage.getItem('bookease_theme')) {
      localStorage.removeItem('bookease_theme');
    }
    document.body.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('bookease_theme_v2', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
