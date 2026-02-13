"use client";

import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="p-2 rounded-md border border-neutral-300 dark:border-neutral-700"
    >
      {theme === "dark" ? "🌙" : "☀️"}
    </button>
  );
}