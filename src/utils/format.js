import dayjs from 'dayjs'

const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const paise = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatMoney = (value) =>
  `₹${(Number.isInteger(value) ? whole : paise).format(value)}`

export const formatDateTime = (iso) => dayjs(iso).format('DD MMM YYYY, hh:mm A')

export const formatDate = (iso) => dayjs(iso).format('DD MMM YYYY')

export const PAYMENT_METHODS = {
  cash: 'Cash',
  upi: 'UPI',
  card: 'Card',
  credit: 'Credit',
  other: 'Other',
}

export const PAYMENT_STATUS = {
  paid: { label: 'Paid', color: 'success' },
  partial: { label: 'Partly paid', color: 'warning' },
  unpaid: { label: 'Unpaid', color: 'error' },
}
