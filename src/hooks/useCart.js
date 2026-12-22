import { useMemo } from 'react'
import { UNITS } from '../data/vegetableData.js'
import {
  calculatePayment,
  calculateTotals,
  getCartError,
  nextQuantity,
} from '../utils/billingCalculations.js'
import { useLocalStorage } from './useLocalStorage.js'

const EMPTY_CART = {
  items: [],
  discountType: 'amount',
  discountValue: '',
  paymentMethod: 'cash',
  amountReceived: '',
  paymentConfirmed: false,
}
const STORAGE_OPTIONS = { keepInMemory: true }

export function useCart() {
  const [stored, setCart] = useLocalStorage(
    'vegpos.cart',
    EMPTY_CART,
    STORAGE_OPTIONS,
  )
  const cart = Array.isArray(stored.items) ? stored : EMPTY_CART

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
      addProduct: (product) =>
        change(({ items = [] }) => {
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
          return {
            items: [
              ...items,
              {
                productId: product.id,
                name: product.name,
                unit: product.unit,
                icon: product.icon,
                price: String(product.price),
                quantity: String(UNITS[product.unit].initial),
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
      setDiscount: (fields) => change(() => fields),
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
