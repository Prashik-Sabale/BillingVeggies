import { UNITS } from '../data/vegetableData.js'
import { PAYMENT_METHODS, PAYMENT_STATUS } from './format.js'

const APP = 'mahakal-billing'
const VERSION = 1

export const createBackup = (data, now) => ({
  app: APP,
  version: VERSION,
  exportedAt: new Date(now).toISOString(),
  data,
})

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isText = (v) => typeof v === 'string' && v.trim() !== ''
const isAmount = (v) => Number.isFinite(v) && v >= 0
const isOptional = (v, test) => v === undefined || v === null || test(v)
const isString = (v) => typeof v === 'string'
const isDate = (v) => isText(v) && !Number.isNaN(Date.parse(v))
const has = (table, key) => Object.hasOwn(table, key)
const allUnique = (list, field) => new Set(list.map((x) => x[field])).size === list.length

const isProduct = (p) =>
  isObject(p) && isText(p.id) && isText(p.name) && isAmount(p.price) && p.price > 0 &&
  isOptional(p.wholesalePrice, isAmount) && has(UNITS, p.unit)

const PROFILE = ['contactPerson', 'mobile', 'address', 'gstin']
const isProfile = (c) => isObject(c) && PROFILE.every((f) => isOptional(c[f], isString))
const isCustomer = (c) =>
  isProfile(c) && isText(c.id) && isText(c.name) &&
  isOptional(c.specialPrices, (s) => isObject(s) && Object.values(s).every(isAmount))

const isBillItem = (i) =>
  isObject(i) && isText(i.name) && isString(i.unit) &&
  [i.price, i.quantity, i.amount].every(isAmount) && isOptional(i.discount, isAmount)
const isBill = (b) =>
  isObject(b) && isText(b.billNumber) && isDate(b.createdAt) &&
  Array.isArray(b.items) && b.items.every(isBillItem) &&
  [b.itemCount, b.subtotal, b.discount, b.grandTotal, b.amountReceived, b.change, b.balance].every(isAmount) &&
  [b.gstRate, b.gstAmount].every((v) => isOptional(v, isAmount)) &&
  has(PAYMENT_METHODS, b.paymentMethod) && has(PAYMENT_STATUS, b.paymentStatus) &&
  isOptional(b.billType, (t) => t === 'retail' || t === 'wholesale') &&
  isOptional(b.customer, (c) => isProfile(c) && isOptional(c.id, isString) && isOptional(c.name, isString))

const isPayment = (p) =>
  isObject(p) && isText(p.id) && isText(p.customerId) && isDate(p.createdAt) &&
  isAmount(p.amount) && has(PAYMENT_METHODS, p.method) && isOptional(p.note, isString) &&
  Array.isArray(p.allocations) &&
  p.allocations.every((a) => isObject(a) && isText(a.billNumber) && isAmount(a.amount))

const isCounter = (c) => isObject(c) && isText(c.day) && Number.isInteger(c.sequence)

const LISTS = {
  products: [isProduct, 'id'],
  customers: [isCustomer, 'id'],
  bills: [isBill, 'billNumber'],
  payments: [isPayment, 'id'],
}

/** Checks everything before anything is replaced. Returns { data } or { error }. */
export function parseBackup(text) {
  let file
  try {
    file = JSON.parse(text)
  } catch {
    return { error: 'This file is not a backup, or it is damaged.' }
  }
  if (!isObject(file) || file.app !== APP || !isObject(file.data)) {
    return { error: 'This file is not a backup from this app.' }
  }
  if (file.version !== VERSION) {
    return { error: 'This backup was made by a different version of the app.' }
  }
  const data = {}
  for (const [name, [isValid, id]] of Object.entries(LISTS)) {
    const list = file.data[name]
    if (!Array.isArray(list) || !list.every(isValid) || !allUnique(list, id)) {
      return { error: `The ${name} in this backup are damaged. Nothing was changed.` }
    }
    data[name] = list
  }
  const billNumbers = new Set(data.bills.map((b) => b.billNumber))
  if (data.payments.some((p) => p.allocations.some((a) => !billNumbers.has(a.billNumber)))) {
    return { error: 'A payment in this backup has no matching bill. Nothing was changed.' }
  }
  const counter = file.data.invoiceCounter ?? null
  if (counter !== null && !isCounter(counter)) {
    return { error: 'The invoice counter in this backup is damaged. Nothing was changed.' }
  }
  return { data: { ...data, invoiceCounter: counter }, exportedAt: file.exportedAt, error: '' }
}

/** Keeps whichever counter is further along, so no invoice number is issued twice. */
export function newerCounter(a, b) {
  if (!a || !b) return a ?? b ?? null
  if (a.day !== b.day) return a.day > b.day ? a : b
  return a.sequence >= b.sequence ? a : b
}
