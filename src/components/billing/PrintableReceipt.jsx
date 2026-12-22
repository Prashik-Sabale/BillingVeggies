import { STORE } from '../../data/storeInfo.js'
import { unitLabel } from '../../utils/billingCalculations.js'
import {
  formatDateTime,
  formatMoney,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
} from '../../utils/format.js'

const Row = ({ label, children, className }) => (
  <div className={className}>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
)

/** paper: "thermal" (80mm) or "a4". A bill without a number prints as an estimate. */
export function PrintableReceipt({ bill, paper }) {
  const discountLabel =
    bill.discountType === 'percent' && bill.discountValue > 0
      ? `Discount (${bill.discountValue}%)`
      : 'Discount'
  return (
    <article className={`receipt receipt--${paper}`}>
      <header>
        <div className="receipt__store">{STORE.name}</div>
        <div>{STORE.address}</div>
        <div>Phone: {STORE.phone}</div>
        {!bill.billNumber && (
          <div className="receipt__estimate">Estimate only. Not a paid bill.</div>
        )}
      </header>

      <dl className="receipt__details">
        {bill.billNumber && <Row label="Invoice no.">{bill.billNumber}</Row>}
        <Row label="Date">{formatDateTime(bill.createdAt)}</Row>
        {bill.billNumber && (
          <Row label="Payment">
            {PAYMENT_METHODS[bill.paymentMethod]} (
            {PAYMENT_STATUS[bill.paymentStatus].label})
          </Row>
        )}
      </dl>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((item) => (
            <tr key={item.productId}>
              <td>{item.name}</td>
              <td>
                {item.quantity} {unitLabel(item.unit)}
              </td>
              <td>{formatMoney(item.price)}</td>
              <td>{formatMoney(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="receipt__summary">
        <Row label="Subtotal">{formatMoney(bill.subtotal)}</Row>
        <Row label={discountLabel}>{formatMoney(bill.discount)}</Row>
        <Row label="Grand total" className="receipt__total">
          {formatMoney(bill.grandTotal)}
        </Row>
        {bill.billNumber && (
          <>
            <Row label="Amount received">{formatMoney(bill.amountReceived)}</Row>
            {bill.balance > 0 ? (
              <Row label="Balance due">{formatMoney(bill.balance)}</Row>
            ) : (
              <Row label="Change">{formatMoney(bill.change)}</Row>
            )}
          </>
        )}
      </dl>

      <footer>Thank you for shopping with us!</footer>
    </article>
  )
}
