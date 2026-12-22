import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculatePayment,
  calculateTotals,
  getCartError,
  lineAmount,
  nextQuantity,
  quantityByUnit,
  sanitizeDecimal,
  suggestCash,
} from '../src/utils/billingCalculations.js'
import { createBill, nextInvoice } from '../src/utils/invoiceGenerator.js'
import { SAMPLE_VEGETABLES } from '../src/data/vegetableData.js'

const item = (name, price, quantity, unit = 'kg') => ({
  productId: name, name, price, quantity, unit,
})
const cart = (overrides) => ({
  items: [item('Potato', '30', '2'), item('Tomato', '50', '1.5'), item('Onion', '40', '1')],
  discountType: 'amount', discountValue: '', paymentMethod: 'cash',
  amountReceived: '', paymentConfirmed: false, ...overrides,
})

test('line amounts', () => {
  assert.equal(lineAmount({ price: '50', quantity: '1.5' }), 75)
  assert.equal(lineAmount({ price: '1.005', quantity: '1' }), 1.01)
  assert.equal(lineAmount({ price: '45', quantity: '0.35' }), 15.75)
  assert.equal(lineAmount({ price: '', quantity: '1' }), 0)
})

test('totals with fixed and percentage discounts', () => {
  assert.equal(calculateTotals(cart()).grandTotal, 175)
  assert.equal(calculateTotals(cart({ discountValue: '25' })).grandTotal, 150)
  const percent = calculateTotals(cart({ discountType: 'percent', discountValue: '10' }))
  assert.deepEqual([percent.discount, percent.grandTotal], [17.5, 157.5])
})

test('discount never exceeds the subtotal and is never negative', () => {
  for (const o of [{ discountValue: '176' }, { discountType: 'percent', discountValue: '101' }]) {
    const totals = calculateTotals(cart(o))
    assert.equal(totals.grandTotal, 0)
    assert.ok(totals.discountError)
    assert.ok(getCartError(cart(o)))
  }
  const negative = calculateTotals(cart({ discountValue: '-5' }))
  assert.equal(negative.discount, 0)
  assert.ok(negative.discountError)
  assert.equal(calculateTotals(cart({ discountValue: '175' })).discountError, '')
})

test('payment: change, balance and status', () => {
  const pay = (o) => calculatePayment({ grandTotal: 175, paymentMethod: 'cash', amountReceived: '', ...o })
  assert.deepEqual(pay({ amountReceived: '200' }), { received: 200, change: 25, balance: 0, status: 'paid' })
  assert.deepEqual(pay({ amountReceived: '100' }), { received: 100, change: 0, balance: 75, status: 'partial' })
  assert.equal(pay({ amountReceived: '0' }).status, 'unpaid')
  assert.equal(pay({}).status, 'paid')
  assert.equal(pay({ paymentMethod: 'upi' }).status, 'unpaid')
  assert.equal(pay({ paymentMethod: 'upi', paymentConfirmed: true }).status, 'paid')
})

test('invalid carts are blocked', () => {
  assert.ok(getCartError(cart({ items: [] })))
  for (const bad of ['', '0', '.', '-1']) {
    assert.ok(getCartError(cart({ items: [item('A', bad, '1')] })))
    assert.ok(getCartError(cart({ items: [item('A', '1', bad)] })))
  }
  assert.equal(getCartError(cart()), '')
})

test('input helpers', () => {
  assert.equal(sanitizeDecimal('-1.2.5kg'), '1.25')
  assert.equal(sanitizeDecimal('1,500'), '1500')
  assert.equal(sanitizeDecimal('0.1259', 3), '0.125')
  assert.equal(nextQuantity('0.1', 0.2), '0.3')
  assert.equal(nextQuantity('', 1), '1')
  assert.deepEqual(suggestCash(175), [180, 200, 500])
  assert.deepEqual(quantityByUnit([item('a', '1', '0.1'), item('b', '1', '0.2'), item('c', '1', '2', 'bunch')]),
    [{ unit: 'kg', quantity: 0.3 }, { unit: 'bunch', quantity: 2 }])
})

test('invoice numbers are unique, even after deletion', () => {
  const now = '2026-01-31T10:00:00'
  const first = nextInvoice([], null, now)
  assert.equal(first.billNumber, 'INV-20260131-001')
  assert.equal(nextInvoice([], first.counter, now).billNumber, 'INV-20260131-002')
  assert.equal(nextInvoice([{ billNumber: 'INV-20260131-1007' }], first.counter, now).billNumber, 'INV-20260131-1008')
  assert.equal(nextInvoice([], first.counter, '2026-02-01T10:00:00').billNumber, 'INV-20260201-001')
})

test('bill snapshot stores numbers', () => {
  const bill = createBill(cart({ discountValue: '5', amountReceived: '200' }), 'X', Date.now())
  assert.equal(bill.items[1].amount, 75)
  assert.deepEqual([bill.grandTotal, bill.change, bill.paymentStatus], [170, 30, 'paid'])
})

test('sample data matches the brief', () => {
  assert.equal(SAMPLE_VEGETABLES.length, 20)
  assert.equal(new Set(SAMPLE_VEGETABLES.map((v) => v.id)).size, 20)
})
