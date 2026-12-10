import { createContext, useContext, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'preply_theme';
const ThemeContext = createContext(null);

export const THEMES = [
  {
    id: 'dark',
    name: 'Obsidian Dark',
    description: 'Deep black with burnt orange & warm gold accents',
    previewBg: '#080808',
    previewCard: '#151515',
    previewAccent: '#D97736',
  },
  {
    id: 'midnight',
    name: 'Midnight Slate',
    description: 'Rich navy-charcoal surface with golden highlights',
    previewBg: '#0B0F19',
    previewCard: '#131A2A',
    previewAccent: '#E7B66B',
  },
  {
    id: 'light',
    name: 'Warm Daylight',
    description: 'Clean light interface with warm amber contrast',
    previewBg: '#F6F4F0',
    previewCard: '#FFFFFF',
    previewAccent: '#D97736',
  },
];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return THEMES.some((t) => t.id === saved) ? saved : 'dark';
  });

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
