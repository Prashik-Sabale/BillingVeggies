import { useState } from 'react'
import dayjs from 'dayjs'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchBar } from '../components/common/SearchBar.jsx'
import { BillingHistoryTable } from '../components/history/BillingHistoryTable.jsx'
import { roundMoney } from '../utils/billingCalculations.js'
import { formatMoney, PAYMENT_METHODS } from '../utils/format.js'

const NO_FILTERS = { query: '', from: '', to: '', method: 'all' }

const dayOf = (iso) => dayjs(iso).format('YYYY-MM-DD')
const totalOf = (bills, field) =>
  formatMoney(roundMoney(bills.reduce((sum, bill) => sum + bill[field], 0)))

export function BillingHistory({ bills, setBills, onView, onReprint, confirm, notify }) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const set = (field) => (value) => setFilters((f) => ({ ...f, [field]: value }))

  const today = dayjs().format('YYYY-MM-DD')
  const todaysBills = bills.filter((bill) => dayOf(bill.createdAt) === today)
  const text = filters.query.trim().toLowerCase()
  const visible = bills.filter((bill) => {
    const day = dayOf(bill.createdAt)
    return (
      bill.billNumber.toLowerCase().includes(text) &&
      (!filters.from || day >= filters.from) &&
      (!filters.to || day <= filters.to) &&
      (filters.method === 'all' || bill.paymentMethod === filters.method)
    )
  })
  const isFiltered = Object.keys(NO_FILTERS).some(
    (field) => filters[field] !== NO_FILTERS[field],
  )

  const deleteBill = (bill) =>
    confirm({
      title: `Delete ${bill.billNumber}?`,
      message: `This bill for ${formatMoney(bill.grandTotal)} will be removed from history and from the sales totals. This cannot be undone.`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        const saved = setBills((list) =>
          list.filter((b) => b.billNumber !== bill.billNumber),
        )
        notify(
          saved
            ? { message: `${bill.billNumber} deleted` }
            : { message: 'Could not delete the bill', severity: 'error' },
        )
      },
    })

  const scope = isFiltered ? ' (filtered)' : ''
  const stats = [
    ["Today's sales", totalOf(todaysBills, 'grandTotal')],
    ["Today's bills", todaysBills.length],
    [`Total sales${scope}`, totalOf(visible, 'grandTotal')],
    [`Bills${scope}`, visible.length],
    [`Balance due${scope}`, totalOf(visible, 'balance')],
  ]

  return (
    <main className="page">
      <div className="page__head">
        <Typography variant="h1">Billing history</Typography>
      </div>
      <dl className="sales surface">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="surface">
        <div className="toolbar no-print">
          <SearchBar
            label="Search bill number"
            value={filters.query}
            onChange={set('query')}
          />
          {[
            ['from', 'From date'],
            ['to', 'To date'],
          ].map(([field, label]) => (
            <TextField
              key={field}
              type="date"
              label={label}
              value={filters[field]}
              onChange={(event) => set(field)(event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          ))}
          <TextField
            select
            label="Payment method"
            value={filters.method}
            onChange={(event) => set('method')(event.target.value)}
            sx={{ width: 160 }}
          >
            <MenuItem value="all">All methods</MenuItem>
            {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <Button onClick={() => setFilters((f) => ({ ...f, from: today, to: today }))}>
            Today
          </Button>
          <Button disabled={!isFiltered} onClick={() => setFilters(NO_FILTERS)}>
            Clear filters
          </Button>
        </div>
        {bills.length === 0 ? (
          <EmptyState
            title="No bills yet"
            action={<Button href="#/billing">Go to Billing</Button>}
          >
            Every completed sale is listed here.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState title="No matching bills">
            Change the dates, payment method or bill number.
          </EmptyState>
        ) : (
          <BillingHistoryTable
            bills={visible}
            onView={onView}
            onReprint={onReprint}
            onDelete={deleteBill}
          />
        )}
      </div>
    </main>
  )
}
