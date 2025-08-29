import React, { useState, useEffect } from "react"

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check initial theme on mount
    if (typeof document !== "undefined") {
      setIsDark(document.body.classList.contains("dark"))
    }
  }, [])

  function toggleTheme() {
    if (typeof document === "undefined") return

    const newIsDark = !isDark
    setIsDark(newIsDark)
    document.body.classList.toggle("dark")
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="cursor-pointer inline-flex items-center justify-center rounded-full text-xl font-medium h-9 w-9 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ring-offset-background bg-foreground text-background hover:bg-foreground/90 hover:scale-105"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      <span className="transition-transform duration-200 hover:rotate-12">
        {isDark ? "☀️" : "🌙"}
      </span>
    </button>
  )
}
