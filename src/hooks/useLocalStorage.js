import { useCallback, useEffect, useRef, useState } from 'react'

function readStoredValue(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)

    if (raw === null) {
      return fallback
    }

    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

/**
 * useState sincronizado con localStorage. Tolera navegadores en modo privado,
 * JSON corrupto y valores borrados desde otra pestaña.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStoredValue(key, initialValue))
  const initialValueRef = useRef(initialValue)

  const setStoredValue = useCallback(
    (nextValue) => {
      setValue((currentValue) => {
        const resolved =
          typeof nextValue === 'function'
            ? nextValue(currentValue)
            : nextValue

        try {
          window.localStorage.setItem(key, JSON.stringify(resolved))
        } catch {
          /* sin espacio o almacenamiento bloqueado */
        }

        return resolved
      })
    },
    [key],
  )

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== key) {
        return
      }

      if (event.newValue === null) {
        setValue(initialValueRef.current)
        return
      }

      try {
        setValue(JSON.parse(event.newValue))
      } catch {
        /* ignorar valores corruptos de otra pestaña */
      }
    }

    window.addEventListener('storage', handleStorage)

    return () => window.removeEventListener('storage', handleStorage)
  }, [key])

  return [value, setStoredValue]
}
