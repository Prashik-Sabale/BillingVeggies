import { SAMPLE_VEGETABLES } from '../data/vegetableData.js'
import { accountDue, allocate, applyAllocations } from '../utils/accounts.js'
import { newerCounter } from '../utils/backup.js'
import { createBill, nextInvoice } from '../utils/invoiceGenerator.js'
import { find, insert, KEYS, newId, remove, transaction, update } from '../utils/storage.js'
import { useLocalStorage } from './useLocalStorage.js'

const NONE = []
export const NOT_SAVED = 'Could not save. Browser storage is full or blocked.'

const hasPayments = (payments, billNumber) =>
  payments.some((p) => p.allocations.some((a) => a.billNumber === billNumber))

/**
 * Every saved record and every way of changing one. Actions return { error },
 * where error is '' on success.
 */
export function useShopData() {
  const [products, setProducts] = useLocalStorage(KEYS.products, SAMPLE_VEGETABLES)
  const [customers, setCustomers] = useLocalStorage(KEYS.customers, NONE)
  const [bills, setBills] = useLocalStorage(KEYS.bills, NONE)
  const [payments] = useLocalStorage(KEYS.payments, NONE)
  const [invoiceCounter] = useLocalStorage(KEYS.invoiceCounter, null)

  const done = (saved, extra) => ({ error: saved ? '' : NOT_SAVED, ...extra })

  const saveSale = (cart, customer) => {
    const now = Date.now()
    let bill
    const saved = transaction({ bills: NONE, invoiceCounter: null }, (current) => {
      const invoice = nextInvoice(current.bills, current.invoiceCounter, now)
      bill = createBill(cart, invoice.billNumber, now, customer)
      return { bills: insert(current.bills, bill), invoiceCounter: invoice.counter }
    })
    return done(saved, { bill })
  }

  /** For bills without a customer account. Accounts use recordPayment instead. */
  const markPaid = (billNumber) =>
    done(
      setBills((list) =>
        list.map((b) =>
          b.billNumber === billNumber
            ? { ...b, amountReceived: b.grandTotal, balance: 0, change: 0, paymentStatus: 'paid' }
            : b,
        ),
      ),
    )

  const deleteBill = (billNumber) => {
    if (hasPayments(payments, billNumber)) {
      return {
        error: `${billNumber} has customer payments on it. Remove those payments on the customer's page first.`,
      }
    }
    return done(setBills((list) => list.filter((b) => b.billNumber !== billNumber)))
  }

  const saveCustomer = (values) => {
    if (values.id) return done(setCustomers((list) => update(list, values.id, values)))
    const customer = {
      ...values,
      id: newId(),
      specialPrices: {},
      archived: false,
      createdAt: new Date().toISOString(),
    }
    return done(setCustomers((list) => insert(list, customer)), { customer })
  }

  const deleteCustomer = (id) => done(setCustomers((list) => remove(list, id)))

  const recordPayment = ({ customerId, amount, method, note, billNumber }) => {
    let error = ''
    const saved = transaction({ bills: NONE, payments: NONE }, (current) => {
      const result = allocate(current.bills, customerId, amount, billNumber)
      error = result.error
      if (error) return null
      const { allocations } = result
      const payment = {
        id: newId(),
        customerId,
        createdAt: new Date().toISOString(),
        amount,
        method,
        note,
        allocations,
      }
      return {
        bills: applyAllocations(current.bills, allocations, 1),
        payments: insert(current.payments, payment),
      }
    })
    return error ? { error } : done(saved)
  }

  const removePayment = (id) =>
    done(
      transaction({ bills: NONE, payments: NONE }, (current) => {
        const payment = find(current.payments, id)
        return (
          payment && {
            bills: applyAllocations(current.bills, payment.allocations, -1),
            payments: remove(current.payments, id),
          }
        )
      }),
    )

  const restore = (data) =>
    done(
      transaction({ invoiceCounter: null }, (current) => ({
        ...data,
        invoiceCounter: newerCounter(current.invoiceCounter, data.invoiceCounter),
      })),
    )

  return {
    products,
    setProducts,
    customers,
    bills,
    payments,
    invoiceCounter,
    dueOf: (customerId) => accountDue(bills, customerId),
    saveSale,
    markPaid,
    deleteBill,
    saveCustomer,
    deleteCustomer,
    recordPayment,
    removePayment,
    restore,
  }
}
