import React, { createContext, useState, useContext } from 'react';

// Create context
const ThemeContext = createContext();

// Light mode colors
export const lightTheme = {
  background: '#F0F4FF',
  card: '#FFFFFF',
  text: '#1A1A2E',
  subText: '#666680',
  primary: '#6C5CE7',
  secondary: '#A29BFE',
  accent: '#FD79A8',
  success: '#00B894',
  warning: '#FDCB6E',
  danger: '#E17055',
  border: '#E8ECFF',
  inputBg: '#F8F9FF',
  shadow: '#6C5CE720',
};

// Dark mode colors
export const darkTheme = {
  background: '#0F0F1A',
  card: '#1E1E32',
  text: '#EAEAFF',
  subText: '#9999BB',
  primary: '#6C5CE7',
  secondary: '#A29BFE',
  accent: '#FD79A8',
  success: '#00B894',
  warning: '#FDCB6E',
  danger: '#E17055',
  border: '#2A2A45',
  inputBg: '#16162A',
  shadow: '#00000060',
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const toggleTheme = () => setIsDark((prev) => !prev);
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook — use this in every screen
export const useTheme = () => useContext(ThemeContext);