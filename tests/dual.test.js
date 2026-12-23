import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculatePayment, calculateTotals, getCartError, itemDiscount, lineAmount,
} from '../src/utils/billingCalculations.js'
import { createBill } from '../src/utils/invoiceGenerator.js'
import { priceFor, repriceItems } from '../src/utils/pricing.js'
import { parsePhone } from '../src/utils/phone.js'
import { invoiceMessage, whatsappUrl } from '../src/utils/whatsapp.js'
import { accountDue, allocate, applyAllocations } from '../src/utils/accounts.js'
import { createBackup, newerCounter, parseBackup } from '../src/utils/backup.js'
import { KEYS, insert, remove, transaction, update } from '../src/utils/storage.js'
import { pageCuts } from '../src/utils/pageCuts.js'
import { billCustomer, getBuyerError } from '../src/utils/buyer.js'
import { pendingCustomers, salesByPeriod, topCustomers, topProducts } from '../src/utils/reports.js'

const line = (o) => ({ productId: 'potato', name: 'Potato', unit: 'kg', price: '30', quantity: '10', ...o })
const cart = (o) => ({
  billType: 'retail', items: [line()], discountType: 'amount', discountValue: '', gstRate: '',
  paymentMethod: 'cash', amountReceived: '', paymentConfirmed: false, ...o,
})
const hotel = {
  id: 'h1', name: 'Hotel Sai', contactPerson: 'Ravi', mobile: '+91 98765 43210',
  address: 'MG Road', gstin: '', specialPrices: { onion: 22 }, archived: false,
}
const creditBill = (n, at, qty = '10', customer = hotel) =>
  createBill(cart({ billType: 'wholesale', paymentMethod: 'credit', items: [line({ quantity: qty })] }), n, at, customer)

test('item discounts: rupees, percent, and limits', () => {
  assert.equal(lineAmount(line({ discountType: 'amount', discountValue: '50' })), 250)
  assert.equal(lineAmount(line({ discountType: 'percent', discountValue: '10' })), 270)
  assert.equal(itemDiscount(line({ discountValue: '' })), 0)
  assert.match(getCartError(cart({ items: [line({ discountValue: '301' })] })), /Potato/)
  assert.match(getCartError(cart({ items: [line({ discountType: 'percent', discountValue: '101' })] })), /Potato/)
})

test('GST is added after every discount', () => {
  const t = calculateTotals(cart({ items: [line({ discountValue: '50' })], discountValue: '50', gstRate: '5' }))
  assert.deepEqual([t.subtotal, t.discount, t.gstAmount, t.grandTotal], [250, 50, 10, 210])
  assert.ok(getCartError(cart({ gstRate: '101' })))
  assert.equal(calculateTotals(cart()).gstAmount, 0)
})

test('credit: blank means nothing paid now, and it is wholesale only', () => {
  const pay = (amountReceived) => calculatePayment({ grandTotal: 300, paymentMethod: 'credit', amountReceived })
  assert.deepEqual([pay('').balance, pay('').status], [300, 'unpaid'])
  assert.deepEqual([pay('100').balance, pay('100').status], [200, 'partial'])
  assert.ok(getCartError(cart({ paymentMethod: 'credit' })))
  assert.equal(getCartError(cart({ billType: 'wholesale', paymentMethod: 'credit' })), '')
})

test('price order: special, wholesale, retail', () => {
  const p = (o) => ({ id: 'onion', price: 40, wholesalePrice: 30, ...o })
  assert.deepEqual(priceFor(p(), 'retail', hotel), { price: 40, source: 'retail' })
  assert.deepEqual(priceFor(p(), 'wholesale', hotel), { price: 22, source: 'special' })
  assert.deepEqual(priceFor(p(), 'wholesale', null), { price: 30, source: 'wholesale' })
  assert.deepEqual(priceFor(p({ wholesalePrice: undefined }), 'wholesale', null), { price: 40, source: 'fallback' })
  const [a, gone] = repriceItems(
    [{ productId: 'onion', price: '99', priceEdited: true }, { productId: 'gone', price: '7' }], [p()], 'wholesale', null)
  assert.deepEqual([a.price, a.priceEdited, gone.price], ['30', false, '7'])
})

test('phone numbers', () => {
  for (const ok of ['9876543210', '09876543210', '+91 98765 43210', '919876543210', '0091 9876543210'])
    assert.equal(parsePhone(ok).digits, '919876543210', ok)
  assert.equal(parsePhone('9876543210').display, '+91 98765 43210')
  assert.equal(parsePhone('+971 50 123 4567').digits, '971501234567')
  for (const bad of ['', '12345', '1234567890', '+91 12345 67890', 'abc', '98765432101'])
    assert.ok(parsePhone(bad).error, bad)
})

test('WhatsApp message and link', () => {
  const bill = creditBill('INV-1', '2026-01-05T10:00:00')
  const text = invoiceMessage(bill, 800)
  for (const part of ['Hello Hotel Sai', 'INV-1', 'Potato', '10 KG', '₹300', 'Unpaid', '₹800']) assert.ok(text.includes(part), part)
  assert.ok(invoiceMessage(createBill(cart(), 'INV-2', 0), 0).startsWith('Hello,'))
  const url = new URL(whatsappUrl('919876543210', text))
  assert.equal(url.origin + url.pathname, 'https://wa.me/919876543210')
  assert.equal(url.searchParams.get('text'), text)
})

test('lump sum clears the oldest bills first and can be reversed', () => {
  const other = { ...hotel, id: 'h2' }
  const bills = [creditBill('C', '2026-01-03'), creditBill('X', '2026-01-01', '10', other), creditBill('B', '2026-01-02'), creditBill('A', '2026-01-01')]
  assert.equal(accountDue(bills, 'h1'), 900)
  const { allocations } = allocate(bills, 'h1', 450)
  assert.deepEqual(allocations, [{ billNumber: 'A', amount: 300 }, { billNumber: 'B', amount: 150 }])
  const paid = applyAllocations(bills, allocations, 1)
  assert.deepEqual(paid.map((b) => [b.balance, b.paymentStatus]), [[300, 'unpaid'], [300, 'unpaid'], [150, 'partial'], [0, 'paid']])
  assert.deepEqual(applyAllocations(paid, allocations, -1), bills)
  assert.deepEqual(allocate(bills, 'h1', 100, 'C').allocations, [{ billNumber: 'C', amount: 100 }])
  assert.ok(allocate(bills, 'h1', 901).error)
  assert.ok(allocate(bills, 'h1', 301, 'C').error)
  assert.ok(allocate(bills, 'h1', 0).error)
})

const fakeStorage = (initial = {}, failOn) => {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    removeItem: (k) => data.delete(k),
    setItem: (k, v) => {
      if (failOn?.(k, v)) throw new Error('full')
      data.set(k, v)
    },
  }
}

test('a failed multi-key save leaves every key as it was', () => {
  const s = fakeStorage({ [KEYS.bills]: '[1]' }, (k) => k === KEYS.payments)
  globalThis.localStorage = s
  const saved = transaction({ bills: [], payments: [] }, ({ bills }) => ({ bills: [...bills, 2], payments: [3] }))
  assert.equal(saved, false)
  assert.deepEqual([...s.data], [[KEYS.bills, '[1]']])
  globalThis.localStorage = fakeStorage({ [KEYS.bills]: '[1]' })
  assert.equal(transaction({ bills: [], payments: [] }, ({ bills }) => ({ bills: [...bills, 2], payments: [3] })), true)
  assert.equal(localStorage.getItem(KEYS.bills), '[1,2]')
})

test('record helpers', () => {
  const list = insert([{ id: 1 }], { id: 2 })
  assert.deepEqual(list.map((r) => r.id), [2, 1])
  assert.deepEqual(update(list, 1, { a: 5 })[1], { id: 1, a: 5 })
  assert.deepEqual(remove(list, 2), [{ id: 1 }])
})

test('backup round trip, and bad files are refused', () => {
  const bill = creditBill('A', '2026-01-01')
  const old = createBill(cart(), 'OLD', 0)
  for (const f of ['billType', 'customer', 'gstRate', 'gstAmount']) delete old[f]
  const data = {
    products: [{ id: 'potato', name: 'Potato', price: 30, unit: 'kg', category: 'Other', icon: 'potato', active: true }],
    customers: [hotel], bills: [bill, old],
    payments: [{ id: 'p', customerId: 'h1', createdAt: bill.createdAt, amount: 10, method: 'cash', note: '', allocations: [{ billNumber: 'A', amount: 10 }] }],
    invoiceCounter: null,
  }
  const text = JSON.stringify(createBackup(data, 0))
  assert.deepEqual(parseBackup(text).data, JSON.parse(JSON.stringify(data)))
  assert.ok(parseBackup('nope').error)
  assert.ok(parseBackup('{"a":1}').error)
  const broken = (change) => {
    const copy = JSON.parse(text)
    change(copy)
    return parseBackup(JSON.stringify(copy)).error
  }
  assert.ok(broken((b) => { b.version = 99 }))
  assert.ok(broken((b) => { delete b.data.bills }))
  assert.ok(broken((b) => { b.data.bills[0].grandTotal = 'x' }))
  assert.ok(broken((b) => { b.data.bills[1].billNumber = 'A' }))
  assert.ok(broken((b) => { b.data.products[0].unit = 'ton' }))
  assert.ok(broken((b) => { b.data.payments[0].allocations[0].billNumber = 'Z' }))
  assert.ok(broken((b) => { b.data.customers = [null] }))
})

test('restoring an old backup does not reissue invoice numbers', () => {
  const now = { day: '20260102', sequence: 5 }
  assert.deepEqual(newerCounter(now, { day: '20260101', sequence: 9 }), now)
  assert.deepEqual(newerCounter(now, { day: '20260102', sequence: 3 }), now)
  assert.deepEqual(newerCounter(null, now), now)
  assert.equal(newerCounter(null, null), null)
})

test('reports split retail and wholesale', () => {
  const retail = createBill(cart(), 'R', '2026-01-01T09:00:00')
  delete retail.billType
  const bills = [creditBill('B', '2026-02-02T09:00:00', '20'), creditBill('A', '2026-01-01T09:00:00'), retail]
  assert.deepEqual(salesByPeriod(bills, 'day'), [
    { period: '2026-02-02', retail: 0, wholesale: 600, total: 600, bills: 1 },
    { period: '2026-01-01', retail: 300, wholesale: 300, total: 600, bills: 2 },
  ])
  assert.equal(salesByPeriod(bills, 'month').length, 2)
  const [top] = topProducts(bills)
  assert.deepEqual([top.name, top.bills, top.quantity, top.amount], ['Potato', 3, 40, 1200])
  assert.deepEqual(topCustomers(bills).map((c) => [c.name, c.bills, c.total]), [['Hotel Sai', 2, 900]])
  const [due] = pendingCustomers(bills)
  assert.deepEqual([due.due, due.bills, due.oldest], [900, 2, bills[1].createdAt])
})

test('PDF pages break between rows', () => {
  assert.deepEqual(pageCuts([10, 40, 90, 130], 80, 100), [0, 80])
  assert.deepEqual(pageCuts([10, 40, 90, 130, 170], 200, 100), [0, 90, 170, 200])
  assert.deepEqual(pageCuts([], 250, 100), [0, 100, 200, 250])
})

test('buyer details', () => {
  const retail = (o) => ({ billType: 'retail', customerName: '', customerMobile: '', ...o })
  assert.equal(billCustomer(retail(), []), null)
  assert.equal(getBuyerError(retail(), []), '')
  assert.ok(getBuyerError(retail({ customerMobile: '123' }), []))
  assert.deepEqual(billCustomer(retail({ customerMobile: '9876543210' }), []), { name: '', mobile: '+91 98765 43210' })
  assert.ok(getBuyerError({ billType: 'wholesale', customerId: null }, [hotel]))
  assert.equal(getBuyerError({ billType: 'wholesale', customerId: 'h1' }, [hotel]), '')
  assert.ok(getBuyerError({ billType: 'wholesale', customerId: 'h1' }, [{ ...hotel, archived: true }]))
})
