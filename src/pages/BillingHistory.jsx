import { useState } from 'react'
import dayjs from 'dayjs'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { BackupButtons } from '../components/history/BackupButtons.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchBar } from '../components/common/SearchBar.jsx'
import { BillingHistoryTable } from '../components/history/BillingHistoryTable.jsx'
import { roundMoney } from '../utils/billingCalculations.js'
import { formatMoney, PAYMENT_METHODS, PAYMENT_STATUS } from '../utils/format.js'
import { isWholesale } from '../utils/invoiceGenerator.js'

const NO_FILTERS = { query: '', from: '', to: '', type: 'all', method: 'all', status: 'all' }

const labelsOf = (table) =>
  Object.entries(table).map(([value, item]) => [value, item.label ?? item])
const CHOICES = [
  ['type', 'Bill type', 'All bills', [['retail', 'Retail'], ['wholesale', 'Wholesale']]],
  ['method', 'Payment method', 'All methods', labelsOf(PAYMENT_METHODS)],
  ['status', 'Payment status', 'All statuses', labelsOf(PAYMENT_STATUS)],
]

const dayOf = (iso) => dayjs(iso).format('YYYY-MM-DD')
const totalOf = (bills, field) =>
  formatMoney(roundMoney(bills.reduce((sum, bill) => sum + bill[field], 0)))

export function BillingHistory({ shop, billActions, confirm, notify, report }) {
  const { bills } = shop
  const [filters, setFilters] = useState(NO_FILTERS)
  const set = (field) => (value) => setFilters((f) => ({ ...f, [field]: value }))

  const today = dayjs().format('YYYY-MM-DD')
  const todaysBills = bills.filter((bill) => dayOf(bill.createdAt) === today)
  const text = filters.query.trim().toLowerCase()
  const visible = bills.filter((bill) => {
    const day = dayOf(bill.createdAt)
    return (
      [bill.billNumber, bill.customer?.name, bill.customer?.mobile].some((value) =>
        value?.toLowerCase().includes(text),
      ) &&
      (filters.type === 'all' || isWholesale(bill) === (filters.type === 'wholesale')) &&
      (filters.status === 'all' || bill.paymentStatus === filters.status) &&
      (!filters.from || day >= filters.from) &&
      (!filters.to || day <= filters.to) &&
      (filters.method === 'all' || bill.paymentMethod === filters.method)
    )
  })
  const isFiltered = Object.keys(NO_FILTERS).some(
    (field) => filters[field] !== NO_FILTERS[field],
  )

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
        <BackupButtons shop={shop} confirm={confirm} notify={notify} report={report} />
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
            label="Search bill number or customer"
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
          {CHOICES.map(([field, label, all, options]) => (
            <TextField
              key={field}
              select
              label={label}
              value={filters[field]}
              onChange={(event) => set(field)(event.target.value)}
              sx={{ width: 150 }}
            >
              <MenuItem value="all">{all}</MenuItem>
              {options.map(([value, text]) => (
                <MenuItem key={value} value={value}>
                  {text}
                </MenuItem>
              ))}
            </TextField>
          ))}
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
            Change the filters or the search text.
          </EmptyState>
        ) : (
          <BillingHistoryTable
            bills={visible}
            {...billActions}
          />
        )}
      </div>
    </main>
  )
}
