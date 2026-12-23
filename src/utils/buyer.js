import { parsePhone } from './phone.js'
import { find } from './storage.js'

/** The saved customer on a wholesale cart, unless archived or deleted since. */
export function selectedCustomer(cart, customers) {
  if (cart.billType !== 'wholesale') return null
  const customer = find(customers, cart.customerId)
  return customer && !customer.archived ? customer : null
}

export const mobileError = (text) => (text.trim() ? parsePhone(text).error : '')

/** Who the invoice is made out to. Null for an anonymous walk-in customer. */
export function billCustomer(cart, customers) {
  if (cart.billType === 'wholesale') return selectedCustomer(cart, customers)
  const name = cart.customerName.trim()
  const mobile = parsePhone(cart.customerMobile).display ?? ''
  return name || mobile ? { name, mobile } : null
}

export function getBuyerError(cart, customers) {
  if (cart.billType === 'wholesale') {
    return selectedCustomer(cart, customers) ? '' : 'Select a wholesale customer'
  }
  return mobileError(cart.customerMobile) && 'Correct the mobile number, or clear it'
}
