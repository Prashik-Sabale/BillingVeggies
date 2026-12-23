import { STORE } from '../../data/storeInfo.js'
import { unitLabel } from '../../utils/billingCalculations.js'
import {
  formatDateTime,
  formatMoney,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
} from '../../utils/format.js'
import { isWholesale } from '../../utils/invoiceGenerator.js'

const Row = ({ label, children, className }) => (
  <div className={className}>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
)

function BillTo({ customer }) {
  const { name, contactPerson, mobile, address, gstin } = customer
  return (
    <section className="receipt__buyer">
      <div>Bill to</div>
      <strong>{name}</strong>
      {address && <div>{address}</div>}
      {(contactPerson || mobile) && (
        <div>{[contactPerson, mobile].filter(Boolean).join(', ')}</div>
      )}
      {gstin && <div>GSTIN: {gstin}</div>}
    </section>
  )
}

/**
 * The one invoice layout, used on screen, on paper and in the PDF.
 * paper: "thermal" (80mm) or "a4". A bill without a number prints as an estimate.
 * accountDue: everything a wholesale customer owes now, including this bill.
 */
export function PrintableReceipt({ bill, accountDue = 0, paper }) {
  const wholesale = isWholesale(bill)
  const { customer } = bill
  const discountLabel =
    bill.discountType === 'percent' && bill.discountValue > 0
      ? `Discount (${bill.discountValue}%)`
      : 'Discount'
  return (
    <article
      className={`receipt receipt--${paper} ${wholesale ? 'receipt--wholesale' : ''}`}
    >
      <header>
        <div>
          <div className="receipt__store">{STORE.name}</div>
          <div>{STORE.address}</div>
          <div>Phone: {STORE.phone}</div>
          {STORE.gstin && <div>GSTIN: {STORE.gstin}</div>}
        </div>
        {wholesale && <div className="receipt__type">Wholesale invoice</div>}
        {!bill.billNumber && (
          <div className="receipt__estimate">Estimate only. Not a paid bill.</div>
        )}
      </header>

      <div className="receipt__parties">
        {wholesale && customer && <BillTo customer={customer} />}
        <dl className="receipt__details">
          {bill.billNumber && <Row label="Invoice no.">{bill.billNumber}</Row>}
          <Row label="Date">{formatDateTime(bill.createdAt)}</Row>
          {!wholesale && customer?.name && <Row label="Customer">{customer.name}</Row>}
          {!wholesale && customer?.mobile && <Row label="Mobile">{customer.mobile}</Row>}
          {bill.billNumber && (
            <Row label="Payment">
              {PAYMENT_METHODS[bill.paymentMethod]} (
              {PAYMENT_STATUS[bill.paymentStatus].label})
            </Row>
          )}
        </dl>
      </div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>{wholesale && paper === 'a4' ? 'Wholesale rate' : 'Rate'}</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((item) => (
            <tr key={item.productId}>
              <td>
                {item.name}
                {item.discount > 0 && (
                  <div className="receipt__less">Discount {formatMoney(item.discount)}</div>
                )}
              </td>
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
        {bill.gstAmount > 0 && (
          <Row label={`GST (${bill.gstRate}%)`}>{formatMoney(bill.gstAmount)}</Row>
        )}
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
            {wholesale && accountDue > bill.balance && (
              <Row label="Total outstanding, all bills">{formatMoney(accountDue)}</Row>
            )}
          </>
        )}
      </dl>

      <footer>
        {wholesale ? 'Thank you for your business!' : 'Thank you for shopping with us!'}
      </footer>
    </article>
  )
}
