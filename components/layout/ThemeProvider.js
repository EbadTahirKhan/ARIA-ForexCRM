'use client'
import { ThemeProvider as Next } from 'next-themes'
export function ThemeProvider({ children }) {
  return <Next attribute="class" defaultTheme="light" enableSystem={false}>{children}</Next>
}
