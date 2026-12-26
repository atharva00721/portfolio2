"use client";

import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Toggle light and dark edition"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="cursor-pointer border-b py-4 pl-4 pr-6 text-right uppercase hover:bg-muted md:pr-8 lg:border-b-0 lg:border-r lg:px-6 lg:py-6 lg:text-left"
    >
      <span className="dark:hidden">Light Edition</span>
      <span className="hidden dark:inline">Dark Edition</span>
    </button>
  );
}
