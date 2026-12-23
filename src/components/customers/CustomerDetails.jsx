import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import { billsOf } from '../../utils/accounts.js'
import { roundMoney } from '../../utils/billingCalculations.js'
import { formatDateTime, formatMoney, PAYMENT_METHODS } from '../../utils/format.js'
import { BillingHistoryTable } from '../history/BillingHistoryTable.jsx'
import { SpecialPrices } from './SpecialPrices.jsx'

export function CustomerDetails({ customer, shop, billActions, onEdit, onRemove, onPay, confirm, report }) {
  const { products, payments, dueOf } = shop
  const bills = billsOf(shop.bills, customer.id)
  const received = payments.filter((p) => p.customerId === customer.id)
  const due = dueOf(customer.id)
  const total = roundMoney(bills.reduce((sum, bill) => sum + bill.grandTotal, 0))

  const save = (fields, message) =>
    report(shop.saveCustomer({ id: customer.id, ...fields }), message)

  const removePayment = (payment) =>
    confirm({
      title: `Remove this payment of ${formatMoney(payment.amount)}?`,
      message: `Use this if it was entered by mistake. ${payment.allocations.map((a) => a.billNumber).join(', ')} will show the amount as due again.`,
      confirmLabel: 'Remove payment',
      onConfirm: () => report(shop.removePayment(payment.id), 'Payment removed'),
    })

  return (
    <main className="page">
      <Button href="#/customers">All customers</Button>
      <div className="page__head">
        <Typography variant="h1">
          {customer.name}
          {customer.archived && ' (archived)'}
        </Typography>
        <div className="page__actions">
          {customer.archived ? (
            <Button onClick={() => save({ archived: false }, `${customer.name} restored`)}>
              Restore
            </Button>
          ) : (
            <Button color="error" onClick={onRemove}>
              {bills.length ? 'Archive' : 'Delete'}
            </Button>
          )}
          <Button variant="outlined" onClick={onEdit}>
            Edit details
          </Button>
          <Button variant="contained" disabled={due === 0} onClick={onPay}>
            Record payment
          </Button>
        </div>
      </div>

      <dl className="sales surface">
        <div>
          <dt>Amount owed</dt>
          <dd className={due > 0 ? 'is-due' : undefined}>{formatMoney(due)}</dd>
        </div>
        <div>
          <dt>Total purchases</dt>
          <dd>{formatMoney(total)}</dd>
        </div>
        <div>
          <dt>Bills</dt>
          <dd>{bills.length}</dd>
        </div>
      </dl>

      <dl className="surface profile">
        {[
          ['Contact person', customer.contactPerson],
          ['Mobile', customer.mobile],
          ['Address', customer.address],
          ['GSTIN', customer.gstin],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || 'Not given'}</dd>
          </div>
        ))}
      </dl>

      <section className="surface panel">
        <Typography variant="h2">Bills</Typography>
        {bills.length === 0 ? (
          <p className="hint">No bills yet.</p>
        ) : (
          <BillingHistoryTable bills={bills} {...billActions} />
        )}
      </section>

      <section className="surface panel">
        <Typography variant="h2">Payments received</Typography>
        {received.length === 0 ? (
          <p className="hint">
            Payments recorded after a sale are listed here. Money paid during a sale is on
            its bill.
          </p>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date and time</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Paid by</TableCell>
                  <TableCell>Used for</TableCell>
                  <TableCell>Note</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {received.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {formatDateTime(payment.createdAt)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {formatMoney(payment.amount)}
                    </TableCell>
                    <TableCell>{PAYMENT_METHODS[payment.method]}</TableCell>
                    <TableCell>
                      {payment.allocations
                        .map((a) => `${a.billNumber}: ${formatMoney(a.amount)}`)
                        .join(', ')}
                    </TableCell>
                    <TableCell>{payment.note}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        color="error"
                        aria-label={`Remove payment of ${formatMoney(payment.amount)}`}
                        onClick={() => removePayment(payment)}
                      >
                        <DeleteOutlined />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </section>

      <section className="surface panel">
        <Typography variant="h2">Special prices</Typography>
        <SpecialPrices
          customer={customer}
          products={products}
          onSave={(specialPrices) => save({ specialPrices }, 'Special prices updated')}
        />
      </section>
    </main>
  )
}
