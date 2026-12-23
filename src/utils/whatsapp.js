import { STORE } from '../data/storeInfo.js'
import { unitLabel } from './billingCalculations.js'
import { formatDate, formatMoney, PAYMENT_STATUS } from './format.js'
import { isWholesale } from './invoiceGenerator.js'

// Very long links are cut off by some browsers; the PDF always has every item.
const MAX_ITEMS = 25

/** accountDue: everything a wholesale customer owes, including this bill. */
export function invoiceMessage(bill, accountDue = 0) {
  const name = bill.customer?.name
  const items = bill.items
    .slice(0, MAX_ITEMS)
    .map((i) => `• ${i.name}: ${i.quantity} ${unitLabel(i.unit)}, ${formatMoney(i.amount)}`)
  if (bill.items.length > MAX_ITEMS) {
    items.push(`…and ${bill.items.length - MAX_ITEMS} more (see the PDF)`)
  }
  const details = [
    `Invoice No: ${bill.billNumber}`,
    `Date: ${formatDate(bill.createdAt)}`,
    `Total Amount: ${formatMoney(bill.grandTotal)}`,
    `Payment Status: ${PAYMENT_STATUS[bill.paymentStatus].label}`,
  ]
  if (bill.balance > 0) details.push(`Balance due: ${formatMoney(bill.balance)}`)
  if (isWholesale(bill) && accountDue > bill.balance) {
    details.push(`Total outstanding on your account: ${formatMoney(accountDue)}`)
  }
  return [
    name ? `Hello ${name},` : 'Hello,',
    'Thank you for shopping with us!',
    'Your invoice has been generated successfully.',
    details.join('\n'),
    `Items:\n${items.join('\n')}`,
    'Please find your invoice attached for your reference.',
    'Thank you for your business!',
    STORE.name,
  ].join('\n\n')
}

export const whatsappUrl = (digits, message) =>
  `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
