import { useCallback, useEffect, useRef, useState } from 'react'

const sameShape = (value, fallback) =>
  fallback === null ||
  (value !== null &&
    typeof value === typeof fallback &&
    Array.isArray(value) === Array.isArray(fallback))

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    const value = JSON.parse(raw)
    return sameShape(value, fallback) ? value : fallback
  } catch {
    return fallback
  }
}

/**
 * State saved in LocalStorage and kept in step across browser tabs.
 *
 * update() returns false when the browser refuses to save (for example, storage is
 * full). The value is then left unchanged, so the UI never shows data that would
 * vanish on refresh. Pass keepInMemory to carry on unsaved instead.
 *
 * `initial` must be a stable reference.
 */
export function useLocalStorage(key, initial, { keepInMemory = false } = {}) {
  const [value, setValue] = useState(() => read(key, initial))
  const latest = useRef(value)
  const unsaved = useRef(false)

  const update = useCallback(
    (next) => {
      const current = unsaved.current
        ? latest.current
        : read(key, latest.current)
      const result = typeof next === 'function' ? next(current) : next
      let saved = true
      try {
        localStorage.setItem(key, JSON.stringify(result))
      } catch {
        saved = false
      }
      if (saved || keepInMemory) {
        unsaved.current = !saved
        latest.current = result
        setValue(result)
      }
      return saved
    },
    [key, keepInMemory],
  )

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== key && event.key !== null) return
      latest.current = read(key, initial)
      setValue(latest.current)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, initial])

  return [value, update]
}
