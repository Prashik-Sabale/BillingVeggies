/** The only module that touches LocalStorage. */
export const KEYS = {
  products: 'vegpos.products',
  customers: 'vegpos.customers',
  bills: 'vegpos.bills',
  payments: 'vegpos.payments',
  invoiceCounter: 'vegpos.invoiceCounter',
  cart: 'vegpos.cart',
  paper: 'vegpos.paper',
  wholesalePaper: 'vegpos.wholesalePaper',
}

const sameShape = (value, fallback) =>
  fallback === null ||
  (value !== null &&
    typeof value === typeof fallback &&
    Array.isArray(value) === Array.isArray(fallback))

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    const value = JSON.parse(raw)
    return sameShape(value, fallback) ? value : fallback
  } catch {
    return fallback
  }
}

/** Returns false when the browser refuses, for example because storage is full. */
export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/**
 * Saves several records together or not at all, so a payment can never be stored
 * without its bills. `fallbacks` names the records (see KEYS) and their empty values;
 * change() gets the current values and returns the ones to replace, or null to stop.
 */
export function transaction(fallbacks, change) {
  const current = Object.fromEntries(
    Object.entries(fallbacks).map(([name, empty]) => [name, read(KEYS[name], empty)]),
  )
  const next = change(current)
  if (!next) return false
  const names = Object.keys(next)
  let before
  try {
    before = names.map((name) => [KEYS[name], localStorage.getItem(KEYS[name])])
  } catch {
    return false
  }
  if (!names.every((name) => write(KEYS[name], next[name]))) {
    // Free the space first, so that the old values are certain to fit again.
    for (const [key] of before) localStorage.removeItem(key)
    for (const [key, raw] of before) if (raw !== null) localStorage.setItem(key, raw)
    return false
  }
  // Browsers only announce changes to other tabs; useLocalStorage listens for this.
  if (typeof window !== 'undefined') {
    for (const [key] of before) window.dispatchEvent(new StorageEvent('storage', { key }))
  }
  return true
}

export const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

// Record lists are kept newest first.
export const insert = (list, record) => [record, ...list]
export const update = (list, id, fields) =>
  list.map((record) => (record.id === id ? { ...record, ...fields } : record))
export const remove = (list, id) => list.filter((record) => record.id !== id)
export const find = (list, id) => list.find((record) => record.id === id)
