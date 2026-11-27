"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

type ThemeToggleProps = {
  size?: "sm" | "default"
}

// Mobile-first: os dois tamanhos têm pelo menos 44px de área de toque
const SIZES = {
  sm: { button: "h-11 w-11", icon: "h-4 w-4" },
  default: { button: "h-11 w-11", icon: "h-[1.15rem] w-[1.15rem]" },
}

export function ThemeToggle({ size = "default" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme()
  const { button, icon } = SIZES[size]

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light"
    // Transição circular só para quem não pediu "reduzir movimento" e em navegadores com View Transitions
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!reduced && "startViewTransition" in document) {
      document.startViewTransition(() => setTheme(next))
    } else {
      setTheme(next)
    }
  }

  return (
    // Sem estilo de foco próprio: vale o contorno global de :focus-visible (2px na cor do anel), visível sobre o vidro
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative inline-flex ${button} shrink-0 items-center justify-center rounded-full bg-secondary/50 backdrop-blur-sm border border-border/50 transition-all hover:bg-secondary active:scale-95`}
      aria-label="Alternar tema"
    >
      <Sun className={`${icon} rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-primary-ink`} />
      <Moon className={`absolute ${icon} rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-primary-ink`} />
    </button>
  )
}
