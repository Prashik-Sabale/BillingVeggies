import { useMemo } from 'react'
import { UNITS } from '../data/vegetableData.js'
import {
  calculatePayment,
  calculateTotals,
  getCartError,
  nextQuantity,
} from '../utils/billingCalculations.js'
import { priceFor, repriceItems } from '../utils/pricing.js'
import { KEYS } from '../utils/storage.js'
import { useLocalStorage } from './useLocalStorage.js'

const EMPTY_CART = {
  billType: 'retail',
  customerId: null, // wholesale
  customerName: '', // retail, optional
  customerMobile: '',
  items: [],
  discountType: 'amount',
  discountValue: '',
  gstRate: '',
  paymentMethod: 'cash',
  amountReceived: '',
  paymentConfirmed: false,
}
const STORAGE_OPTIONS = { keepInMemory: true }

export function useCart() {
  const [stored, setCart] = useLocalStorage(KEYS.cart, EMPTY_CART, STORAGE_OPTIONS)
  const cart = Array.isArray(stored.items) ? { ...EMPTY_CART, ...stored } : EMPTY_CART

  const actions = useMemo(() => {
    // A changed total needs a fresh "payment received" tick.
    const change = (patch) =>
      setCart((current) => ({
        ...EMPTY_CART,
        ...current,
        paymentConfirmed: false,
        ...patch(current),
      }))
    const changeItem = (productId, patch) =>
      change(({ items }) => ({
        items: items.map((item) =>
          item.productId === productId ? { ...item, ...patch(item) } : item,
        ),
      }))

    return {
      addProduct: (product, customer) =>
        change(({ items = [], billType }) => {
          if (items.some((item) => item.productId === product.id)) {
            return {
              items: items.map((item) =>
                item.productId === product.id
                  ? {
                      ...item,
                      quantity: nextQuantity(
                        item.quantity,
                        UNITS[item.unit].initial,
                      ),
                    }
                  : item,
              ),
            }
          }
          const { price, source } = priceFor(product, billType, customer)
          return {
            items: [
              ...items,
              {
                productId: product.id,
                name: product.name,
                unit: product.unit,
                icon: product.icon,
                price: String(price),
                priceSource: source,
                priceEdited: false,
                quantity: String(UNITS[product.unit].initial),
                discountType: 'amount',
                discountValue: '',
              },
            ],
          }
        }),
      setItem: (productId, fields) => changeItem(productId, () => fields),
      stepQuantity: (productId, step) =>
        changeItem(productId, (item) => ({
          quantity: nextQuantity(item.quantity, step),
        })),
      removeItem: (productId) =>
        change(({ items }) => ({
          items: items.filter((item) => item.productId !== productId),
        })),
      /** Changes who the bill is for, which also changes the prices. */
      setBuyer: (billType, customer, products) =>
        change((current) => ({
          billType,
          customerId: customer?.id ?? null,
          items: repriceItems(current.items ?? [], products, billType, customer),
          // Hotels usually pay later, so a forgotten choice must not read as paid.
          ...(billType !== current.billType && {
            paymentMethod: billType === 'wholesale' ? 'credit' : 'cash',
            amountReceived: '',
          }),
        })),
      setContact: (fields) =>
        setCart((current) => ({ ...EMPTY_CART, ...current, ...fields })),
      setDiscount: (fields) => change(() => fields),
      setGst: (gstRate) => change(() => ({ gstRate })),
      setPayment: (fields) => change(() => fields),
      reset: () => setCart(EMPTY_CART),
    }
  }, [setCart])

  const totals = calculateTotals(cart)
  return {
    cart,
    totals,
    payment: calculatePayment({ ...cart, grandTotal: totals.grandTotal }),
    error: getCartError(cart),
    ...actions,
  }
}
