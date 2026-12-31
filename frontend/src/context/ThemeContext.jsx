import { createContext, useContext, useEffect, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const WORKSPACE_THEMES = [
  {
    id: 'graphite',
    name: 'Graphite & Emerald',
    description: 'Signature warm ivory canvas with emerald accents',
    swatchBg: 'linear-gradient(135deg, #F7F8F6 0%, #E6F4EF 100%)',
    swatchAccent: '#16866A',
    mode: 'Light'
  },
  {
    id: 'editorial',
    name: 'Warm Editorial',
    description: 'Soft ivory paper with rich terracotta ink',
    swatchBg: 'linear-gradient(135deg, #FAF7F2 0%, #FAECE3 100%)',
    swatchAccent: '#9A3412',
    mode: 'Light'
  },
  {
    id: 'sage',
    name: 'Nordic Sage',
    description: 'Calm botanical mist with forest pine',
    swatchBg: 'linear-gradient(135deg, #F1F6F4 0%, #E0F5F2 100%)',
    swatchAccent: '#0F766E',
    mode: 'Light'
  },
  {
    id: 'midnight',
    name: 'Midnight Graphite',
    description: 'Deep charcoal graphite with crisp emerald',
    swatchBg: 'linear-gradient(135deg, #0F1614 0%, #1E2B28 100%)',
    swatchAccent: '#36A886',
    mode: 'Dark'
  }
];

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useLocalStorage('talentdesk_theme_v2', 'graphite');

  useEffect(() => {
    const valid = WORKSPACE_THEMES.some((item) => item.id === theme) ? theme : 'graphite';
    document.documentElement.setAttribute('data-theme', valid);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      themes: WORKSPACE_THEMES,
      isDark: theme === 'midnight',
      currentTheme: WORKSPACE_THEMES.find((item) => item.id === theme) || WORKSPACE_THEMES[0]
    }),
    [theme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
};
