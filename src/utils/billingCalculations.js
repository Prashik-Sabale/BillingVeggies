import { UNITS } from '../data/vegetableData.js'

// Cart fields hold the text the shopkeeper typed, so everything is parsed here.
export function parseNumber(value) {
  if (typeof value === 'number') return value
  const text = String(value ?? '').trim()
  return text === '' ? NaN : Number(text)
}

export const isPositive = (value) => {
  const number = parseNumber(value)
  return Number.isFinite(number) && number > 0
}

// toFixed first, so that binary noise (1.005 * 100 = 100.49999...) cannot lose a paisa.
export const roundMoney = (value) =>
  Math.round(Number((value * 100).toFixed(4))) / 100

export const roundQuantity = (value) => Math.round(value * 1000) / 1000

/** Keeps digits and one decimal point, e.g. "-1.2.5kg" becomes "1.25". */
export function sanitizeDecimal(text, decimals = 2, maxWhole = 6) {
  const [whole, ...rest] = text.replace(/[^\d.]/g, '').split('.')
  const start = whole.slice(0, maxWhole)
  return rest.length ? `${start}.${rest.join('').slice(0, decimals)}` : start
}

export const lineAmount = ({ price, quantity }) =>
  isPositive(price) && isPositive(quantity)
    ? roundMoney(parseNumber(price) * parseNumber(quantity))
    : 0

/** Totals per unit, because kilograms and bunches cannot be added together. */
export function quantityByUnit(items) {
  const totals = {}
  for (const { unit, quantity } of items) {
    if (isPositive(quantity)) {
      totals[unit] = roundQuantity((totals[unit] ?? 0) + parseNumber(quantity))
    }
  }
  return Object.entries(totals).map(([unit, quantity]) => ({ unit, quantity }))
}

export function calculateTotals({ items, discountType, discountValue }) {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + lineAmount(item), 0),
  )
  const entered = parseNumber(discountValue)
  const value = Number.isFinite(entered) ? entered : 0
  const requested =
    discountType === 'percent' ? roundMoney((subtotal * value) / 100) : value

  let discountError = ''
  if (value < 0) discountError = 'Discount cannot be negative'
  else if (discountType === 'percent' && value > 100)
    discountError = 'Discount cannot be more than 100%'
  else if (requested > subtotal)
    discountError = 'Discount cannot be more than the subtotal'

  const discount = Math.min(Math.max(requested, 0), subtotal)
  return {
    itemCount: items.length,
    subtotal,
    discount,
    discountError,
    grandTotal: roundMoney(subtotal - discount),
  }
}

/**
 * Cash: a blank "amount received" means the customer gave the exact amount.
 * UPI, card, other: all or nothing, depending on whether it is marked as paid.
 */
export function calculatePayment({
  grandTotal,
  paymentMethod,
  amountReceived,
  paymentConfirmed,
}) {
  let received
  if (paymentMethod === 'cash') {
    const entered = parseNumber(amountReceived)
    received = Number.isFinite(entered) ? entered : grandTotal
  } else {
    received = paymentConfirmed ? grandTotal : 0
  }
  const balance = roundMoney(Math.max(0, grandTotal - received))
  let status = 'partial'
  if (balance === 0) status = 'paid'
  else if (received === 0) status = 'unpaid'
  return {
    received,
    change: roundMoney(Math.max(0, received - grandTotal)),
    balance,
    status,
  }
}

/** Returns the first reason this bill cannot be completed, or ''. */
export function getCartError(cart) {
  if (cart.items.length === 0) return 'Add at least one vegetable to the bill'
  for (const item of cart.items) {
    if (!isPositive(item.price)) return `Enter a price for ${item.name}`
    if (!isPositive(item.quantity)) return `Enter a quantity for ${item.name}`
  }
  return calculateTotals(cart).discountError
}

/** Likely notes a customer hands over, e.g. 175 gives 180, 200, 500. */
export function suggestCash(total) {
  if (total <= 0) return []
  const amounts = [10, 50, 100, 500].map((n) => Math.ceil(total / n) * n)
  return [...new Set(amounts)].filter((n) => n > total).slice(0, 3)
}

export const nextQuantity = (quantity, change) =>
  String(roundQuantity((isPositive(quantity) ? parseNumber(quantity) : 0) + change))

export const unitLabel = (unit) => UNITS[unit]?.label ?? unit
