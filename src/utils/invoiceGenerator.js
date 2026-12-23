import dayjs from 'dayjs'
import {
  calculatePayment,
  calculateTotals,
  itemDiscount,
  lineAmount,
  parseNumber,
} from './billingCalculations.js'

/**
 * Numbers look like INV-20260131-001 and restart each day. The counter remembers
 * the last number issued, so deleting a bill never frees its number for reuse.
 */
export function nextInvoice(bills, counter, now) {
  const day = dayjs(now).format('YYYYMMDD')
  const prefix = `INV-${day}-`
  const used = bills
    .filter((bill) => bill.billNumber.startsWith(prefix))
    .map((bill) => Number(bill.billNumber.slice(prefix.length)) || 0)
  const last = counter?.day === day ? counter.sequence : 0
  const sequence = used.reduce((max, n) => Math.max(max, n), last) + 1
  return {
    billNumber: prefix + String(sequence).padStart(3, '0'),
    counter: { day, sequence },
  }
}

/** Old bills have no type; the shop only did retail then. */
export const isWholesale = (bill) => bill.billType === 'wholesale'

/** A copy, so later changes to a customer's profile never rewrite an old invoice. */
function customerSnapshot(customer) {
  if (!customer) return null
  const {
    id = null,
    name = '',
    contactPerson = '',
    mobile = '',
    address = '',
    gstin = '',
  } = customer
  return { id, name, contactPerson, mobile, address, gstin }
}

/** Freezes the cart into a bill. Without a bill number it is only an estimate. */
export function createBill(cart, billNumber, now, customer = null) {
  const { itemCount, subtotal, discount, gstRate, gstAmount, grandTotal } =
    calculateTotals(cart)
  const payment = calculatePayment({ ...cart, grandTotal })
  return {
    billNumber,
    createdAt: new Date(now).toISOString(),
    billType: cart.billType === 'wholesale' ? 'wholesale' : 'retail',
    customer: customerSnapshot(customer),
    items: cart.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      unit: item.unit,
      price: parseNumber(item.price),
      quantity: parseNumber(item.quantity),
      discount: itemDiscount(item),
      amount: lineAmount(item),
    })),
    itemCount,
    subtotal,
    discountType: cart.discountType,
    discountValue: parseNumber(cart.discountValue) || 0,
    discount,
    gstRate,
    gstAmount,
    grandTotal,
    paymentMethod: cart.paymentMethod,
    amountReceived: payment.received,
    change: payment.change,
    balance: payment.balance,
    paymentStatus: payment.status,
  }
}
