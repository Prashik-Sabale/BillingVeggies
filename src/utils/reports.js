import dayjs from 'dayjs'
import { roundMoney, roundQuantity } from './billingCalculations.js'
import { isWholesale } from './invoiceGenerator.js'

const PERIODS = { day: 'YYYY-MM-DD', month: 'YYYY-MM' }

/** Groups by key, starting each group from create() and folding records in with add(). */
function group(records, keyOf, create, add) {
  const groups = new Map()
  for (const record of records) {
    const key = keyOf(record)
    if (!groups.has(key)) groups.set(key, create(record))
    add(groups.get(key), record)
  }
  return [...groups.values()]
}

/** by: "day" or "month". Newest first. */
export const salesByPeriod = (bills, by) =>
  group(
    bills,
    (bill) => dayjs(bill.createdAt).format(PERIODS[by]),
    (bill) => ({
      period: dayjs(bill.createdAt).format(PERIODS[by]),
      retail: 0,
      wholesale: 0,
      total: 0,
      bills: 0,
    }),
    (row, bill) => {
      const type = isWholesale(bill) ? 'wholesale' : 'retail'
      row[type] = roundMoney(row[type] + bill.grandTotal)
      row.total = roundMoney(row.total + bill.grandTotal)
      row.bills += 1
    },
  ).sort((a, b) => b.period.localeCompare(a.period))

/** Most often bought first. Amounts are before bill discounts and GST. */
export const topProducts = (bills) =>
  group(
    bills.flatMap((bill) => bill.items),
    // A product sold by the kilogram and later by the piece cannot be added up.
    (item) => `${item.productId ?? item.name}|${item.unit}`,
    ({ productId, name, unit }) => ({ productId, name, unit, bills: 0, quantity: 0, amount: 0 }),
    (row, item) => {
      row.bills += 1
      row.quantity = roundQuantity(row.quantity + item.quantity)
      row.amount = roundMoney(row.amount + item.amount)
    },
  ).sort((a, b) => b.bills - a.bills || b.amount - a.amount)

const byCustomer = (bills) =>
  group(
    bills.filter((bill) => bill.customer?.id),
    (bill) => bill.customer.id,
    ({ customer, createdAt }) => ({
      id: customer.id, name: customer.name, bills: 0, total: 0, due: 0, oldest: createdAt,
    }),
    (row, bill) => {
      row.bills += 1
      row.total = roundMoney(row.total + bill.grandTotal)
      row.due = roundMoney(row.due + bill.balance)
      if (bill.createdAt < row.oldest) row.oldest = bill.createdAt
    },
  )

export const topCustomers = (bills) => byCustomer(bills).sort((a, b) => b.total - a.total)

/** bills and oldest count only what is still unpaid. */
export const pendingCustomers = (bills) =>
  byCustomer(bills.filter((bill) => bill.balance > 0)).sort((a, b) => b.due - a.due)
