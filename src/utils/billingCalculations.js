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

const grossAmount = ({ price, quantity }) =>
  isPositive(price) && isPositive(quantity)
    ? roundMoney(parseNumber(price) * parseNumber(quantity))
    : 0

/** What a typed discount comes to in rupees, and why it is not allowed (or ''). */
function resolveDiscount(type, typed, base, baseName) {
  const entered = parseNumber(typed)
  const value = Number.isFinite(entered) ? entered : 0
  const requested = type === 'percent' ? roundMoney((base * value) / 100) : value

  let error = ''
  if (value < 0) error = 'Discount cannot be negative'
  else if (type === 'percent' && value > 100)
    error = 'Discount cannot be more than 100%'
  else if (requested > base) error = `Discount cannot be more than the ${baseName}`
  return { discount: Math.min(Math.max(requested, 0), base), error }
}

const resolveItemDiscount = (item) =>
  resolveDiscount(item.discountType, item.discountValue, grossAmount(item), 'item amount')

export const itemDiscount = (item) => resolveItemDiscount(item).discount
export const itemDiscountError = (item) => resolveItemDiscount(item).error

/** Line total after the item's own discount. */
export const lineAmount = (item) => roundMoney(grossAmount(item) - itemDiscount(item))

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

/** Order: item discounts, bill discount, then GST on what is left. */
export function calculateTotals({ items, discountType, discountValue, gstRate }) {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + lineAmount(item), 0),
  )
  const { discount, error } = resolveDiscount(
    discountType,
    discountValue,
    subtotal,
    'subtotal',
  )
  const taxable = roundMoney(subtotal - discount)
  const rate = parseNumber(gstRate) || 0
  const gstError = rate < 0 || rate > 100 ? 'GST must be between 0 and 100%' : ''
  const gstAmount = gstError ? 0 : roundMoney((taxable * rate) / 100)
  return {
    itemCount: items.length,
    subtotal,
    discount,
    discountError: error,
    gstRate: rate,
    gstError,
    gstAmount,
    grandTotal: roundMoney(taxable + gstAmount),
  }
}

/**
 * Cash: a blank "amount received" means the customer gave the exact amount.
 * Credit: a blank "paid now" means nothing was paid yet.
 * UPI, card, other: all or nothing, depending on whether it is marked as paid.
 */
export function calculatePayment({
  grandTotal,
  paymentMethod,
  amountReceived,
  paymentConfirmed,
}) {
  let received
  if (paymentMethod === 'cash' || paymentMethod === 'credit') {
    const entered = parseNumber(amountReceived)
    const whenBlank = paymentMethod === 'cash' ? grandTotal : 0
    received = Number.isFinite(entered) ? entered : whenBlank
  } else {
    received = paymentConfirmed ? grandTotal : 0
  }
  const balance = roundMoney(Math.max(0, grandTotal - received))
  return {
    received,
    change: roundMoney(Math.max(0, received - grandTotal)),
    balance,
    status: paymentStatus(received, balance),
  }
}

export function paymentStatus(received, balance) {
  if (balance === 0) return 'paid'
  return received === 0 ? 'unpaid' : 'partial'
}

/** Returns the first reason this bill cannot be completed, or ''. */
export function getCartError(cart) {
  if (cart.items.length === 0) return 'Add at least one vegetable to the bill'
  for (const item of cart.items) {
    if (!isPositive(item.price)) return `Enter a price for ${item.name}`
    if (!isPositive(item.quantity)) return `Enter a quantity for ${item.name}`
    const discountError = itemDiscountError(item)
    if (discountError) return `${item.name}: ${discountError}`
  }
  if (cart.paymentMethod === 'credit' && cart.billType !== 'wholesale') {
    return 'Credit is only for wholesale customers'
  }
  const { discountError, gstError } = calculateTotals(cart)
  return discountError || gstError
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
