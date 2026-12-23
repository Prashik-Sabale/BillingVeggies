import { useState } from 'react'
import dayjs from 'dayjs'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { roundMoney, unitLabel } from '../utils/billingCalculations.js'
import { formatDate, formatMoney } from '../utils/format.js'
import { isWholesale } from '../utils/invoiceGenerator.js'
import { pendingCustomers, salesByPeriod, topCustomers, topProducts } from '../utils/reports.js'

const TOP = 10
const DAY = 'YYYY-MM-DD'
const RANGES = {
  Today: () => ({ from: dayjs().format(DAY), to: dayjs().format(DAY) }),
  'This month': () => ({ from: dayjs().startOf('month').format(DAY), to: dayjs().format(DAY) }),
  'All time': () => ({ from: '', to: '' }),
}

const sum = (bills, field) =>
  roundMoney(bills.reduce((total, bill) => total + bill[field], 0))
const customerLink = ({ id, name }) => <Link href={`#/customers/${id}`}>{name}</Link>

/** columns: [heading, (row) => cell, isNumber] */
function Panel({ title, action, note, columns, rows, keyOf, empty }) {
  return (
    <section className="surface panel">
      <div className="panel__head">
        <Typography variant="h2">{title}</Typography>
        {action}
      </div>
      {rows.length === 0 ? (
        <p className="hint">{empty}</p>
      ) : (
        <TableContainer sx={{ maxHeight: 420 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                {columns.map(([heading, , isNumber]) => (
                  <TableCell key={heading} align={isNumber ? 'right' : 'left'}>
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={keyOf(row)}>
                  {columns.map(([heading, cell, isNumber]) => (
                    <TableCell key={heading} align={isNumber ? 'right' : 'left'}>
                      {cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {note && rows.length > 0 && <p className="hint">{note}</p>}
    </section>
  )
}

export function Reports({ bills }) {
  const [range, setRange] = useState(RANGES['This month'])
  const [by, setBy] = useState('day')

  const inRange = bills.filter((bill) => {
    const day = dayjs(bill.createdAt).format(DAY)
    return (!range.from || day >= range.from) && (!range.to || day <= range.to)
  })
  const wholesale = inRange.filter(isWholesale)
  const retail = inRange.filter((bill) => !isWholesale(bill))
  const pending = pendingCustomers(bills)
  const wholesaleDue = sum(bills.filter(isWholesale), 'balance')

  return (
    <main className="page">
      <div className="page__head">
        <Typography variant="h1">Reports</Typography>
        <div className="page__actions">
          {Object.entries(RANGES).map(([label, get]) => {
            const { from, to } = get()
            const isCurrent = from === range.from && to === range.to
            return (
              <Button
                key={label}
                variant={isCurrent ? 'contained' : 'outlined'}
                aria-pressed={isCurrent}
                onClick={() => setRange(get())}
              >
                {label}
              </Button>
            )
          })}
          {[
            ['from', 'From date'],
            ['to', 'To date'],
          ].map(([field, label]) => (
            <TextField
              key={field}
              type="date"
              label={label}
              value={range[field]}
              onChange={(event) => setRange((r) => ({ ...r, [field]: event.target.value }))}
              sx={{ '& .MuiInputBase-root': { bgcolor: 'background.paper' } }}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          ))}
        </div>
      </div>

      <dl className="sales surface">
        {[
          ['Total sales', formatMoney(sum(inRange, 'grandTotal'))],
          [`Retail (${retail.length} bills)`, formatMoney(sum(retail, 'grandTotal'))],
          [`Wholesale (${wholesale.length} bills)`, formatMoney(sum(wholesale, 'grandTotal'))],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="sales surface">
        {[
          ['Wholesale credit due now', wholesaleDue],
          ['All money due now, with retail', sum(bills, 'balance')],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className={value > 0 ? 'is-due' : undefined}>{formatMoney(value)}</dd>
          </div>
        ))}
      </dl>

      {bills.length === 0 ? (
        <div className="surface">
          <EmptyState
            title="Nothing to report yet"
            action={<Button href="#/billing">Go to Billing</Button>}
          >
            Reports fill in as you complete sales.
          </EmptyState>
        </div>
      ) : (
        <div className="panels">
          <Panel
            title="Sales"
            action={
              <ToggleButtonGroup
                exclusive
                size="small"
                color="primary"
                value={by}
                onChange={(_, next) => next && setBy(next)}
                aria-label="Group sales by"
              >
                <ToggleButton value="day">Daily</ToggleButton>
                <ToggleButton value="month">Monthly</ToggleButton>
              </ToggleButtonGroup>
            }
            rows={salesByPeriod(inRange, by)}
            keyOf={(row) => row.period}
            empty="No sales in these dates."
            columns={[
              [
                by === 'day' ? 'Day' : 'Month',
                (r) => dayjs(r.period).format(by === 'day' ? 'DD MMM YYYY' : 'MMM YYYY'),
              ],
              ['Bills', (r) => r.bills, true],
              ['Retail', (r) => formatMoney(r.retail), true],
              ['Wholesale', (r) => formatMoney(r.wholesale), true],
              ['Total', (r) => <b>{formatMoney(r.total)}</b>, true],
            ]}
          />
          <Panel
            title="Pending wholesale payments"
            rows={pending.filter((row) => row.due > 0)}
            keyOf={(row) => row.id}
            empty="No wholesale customer owes anything."
            note="Everything due now, whatever dates are chosen."
            columns={[
              ['Customer', customerLink],
              ['Unpaid bills', (r) => r.bills, true],
              ['Oldest', (r) => formatDate(r.oldest)],
              ['Due', (r) => <b>{formatMoney(r.due)}</b>, true],
            ]}
          />
          <Panel
            title="Most purchased vegetables"
            rows={topProducts(inRange).slice(0, TOP)}
            keyOf={(row) => `${row.productId}|${row.unit}`}
            empty="No sales in these dates."
            note="Amounts are before bill discounts and GST."
            columns={[
              ['Vegetable', (r) => r.name],
              ['Bills', (r) => r.bills, true],
              ['Quantity', (r) => `${r.quantity} ${unitLabel(r.unit)}`, true],
              ['Amount', (r) => formatMoney(r.amount), true],
            ]}
          />
          <Panel
            title="Top wholesale customers"
            rows={topCustomers(inRange).slice(0, TOP)}
            keyOf={(row) => row.id}
            empty="No wholesale sales in these dates."
            columns={[
              ['Customer', customerLink],
              ['Bills', (r) => r.bills, true],
              ['Purchases', (r) => <b>{formatMoney(r.total)}</b>, true],
            ]}
          />
        </div>
      )}
    </main>
  )
}
