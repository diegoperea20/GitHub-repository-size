import { useCallback, useEffect, useState } from 'react'
import { useLocalStorage } from './useLocalStorage'

const THEME_KEY = 'gh-size:theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function getSystemDark() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false
  }

  return window.matchMedia(DARK_QUERY).matches
}

/**
 * Preferencia "system" | "light" | "dark" con persistencia. Mientras el usuario
 * no elige manualmente, sigue los cambios del sistema operativo.
 */
export function useTheme() {
  const [preference, setPreference] = useLocalStorage(THEME_KEY, 'system')
  const [systemDark, setSystemDark] = useState(getSystemDark)

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY)

    if (!media) {
      return undefined
    }

    const handleChange = (event) => setSystemDark(event.matches)

    media.addEventListener('change', handleChange)

    return () => media.removeEventListener('change', handleChange)
  }, [])

  const isDark = preference === 'dark' || (preference !== 'light' && systemDark)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'
  }, [isDark])

  const toggleTheme = useCallback(() => {
    setPreference(isDark ? 'light' : 'dark')
  }, [isDark, setPreference])

  return { isDark, preference, toggleTheme }
}
