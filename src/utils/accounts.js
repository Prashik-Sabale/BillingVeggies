import { isPositive, paymentStatus, roundMoney } from './billingCalculations.js'
import { formatMoney } from './format.js'

const sum = (list, field) => roundMoney(list.reduce((total, x) => total + x[field], 0))

export const billsOf = (bills, customerId) =>
  bills.filter((bill) => bill.customer?.id === customerId)

export const accountDue = (bills, customerId) =>
  customerId ? sum(billsOf(bills, customerId), 'balance') : 0

/** Splits a payment over unpaid bills, oldest first, or over one bill if named. */
export function allocate(bills, customerId, amount, billNumber) {
  const unpaid = billsOf(bills, customerId)
    .filter((b) => b.balance > 0 && (!billNumber || b.billNumber === billNumber))
    .sort((a, b) =>
      a.createdAt === b.createdAt
        ? a.billNumber.localeCompare(b.billNumber)
        : a.createdAt.localeCompare(b.createdAt),
    )
  const due = sum(unpaid, 'balance')
  if (!isPositive(amount)) return { error: 'Enter an amount above ₹0' }
  if (amount > due) return { error: `Only ${formatMoney(due)} is due` }

  const allocations = []
  let left = amount
  for (const bill of unpaid) {
    if (left <= 0) break
    const part = Math.min(left, bill.balance)
    allocations.push({ billNumber: bill.billNumber, amount: part })
    left = roundMoney(left - part)
  }
  return { allocations, error: '' }
}

/** sign: 1 records the payment on its bills, -1 takes it back off. */
export function applyAllocations(bills, allocations, sign) {
  const byBill = new Map(allocations.map((a) => [a.billNumber, a.amount * sign]))
  return bills.map((bill) => {
    const amount = byBill.get(bill.billNumber)
    if (!amount) return bill
    const amountReceived = roundMoney(bill.amountReceived + amount)
    const balance = roundMoney(bill.balance - amount)
    return {
      ...bill,
      amountReceived,
      balance,
      paymentStatus: paymentStatus(amountReceived, balance),
    }
  })
}
