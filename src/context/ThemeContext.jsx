"use client";

import { createContext, useContext, useEffect, useState } from "react";
const KEY = "moneymate.theme";
const ThemeContext = createContext(null);
export function ThemeProvider({ children }) {
  // Default to light; real value is read after hydration to avoid SSR mismatch.
  const [theme, setThemeState] = useState("light");
  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    const initial =
      stored ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setThemeState(initial);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  const setTheme = (t) => {
    window.localStorage.setItem(KEY, t);
    setThemeState(t);
  };
  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark") }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
