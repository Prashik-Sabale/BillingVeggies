import { isPositive } from './billingCalculations.js'

/**
 * Wholesale uses the customer's special price, then the product's wholesale price.
 * "fallback" means neither is set, so the retail price is used and must be flagged.
 */
export function priceFor(product, billType, customer) {
  if (billType !== 'wholesale') return { price: product.price, source: 'retail' }
  const special = customer?.specialPrices?.[product.id]
  if (isPositive(special)) return { price: special, source: 'special' }
  if (isPositive(product.wholesalePrice)) {
    return { price: product.wholesalePrice, source: 'wholesale' }
  }
  return { price: product.price, source: 'fallback' }
}

/** Items whose product has since been deleted keep the price they have. */
export function repriceItems(items, products, billType, customer) {
  return items.map((item) => {
    const product = products.find((p) => p.id === item.productId)
    if (!product) return item
    const { price, source } = priceFor(product, billType, customer)
    return { ...item, price: String(price), priceSource: source, priceEdited: false }
  })
}

/** Shown beside a wholesale price that is not simply the wholesale price. */
export const PRICE_NOTES = {
  special: 'Special price',
  fallback: 'Retail price',
}
