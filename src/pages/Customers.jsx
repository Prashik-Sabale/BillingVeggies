import { useState } from 'react'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Link from '@mui/material/Link'
import Switch from '@mui/material/Switch'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import Add from '@mui/icons-material/Add'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchBar } from '../components/common/SearchBar.jsx'
import { CustomerDetails } from '../components/customers/CustomerDetails.jsx'
import { CustomerForm } from '../components/customers/CustomerForm.jsx'
import { billsOf } from '../utils/accounts.js'
import { formatMoney } from '../utils/format.js'
import { find } from '../utils/storage.js'

export function Customers({ customerId, shop, billActions, onPay, confirm, report }) {
  const { customers, bills, dueOf } = shop
  const [query, setQuery] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  // null = closed, {} = adding, { customer } = editing
  const [form, setForm] = useState(null)

  const submitForm = (values) => {
    const message = `${values.name} ${values.id ? 'updated' : 'added'}`
    if (report(shop.saveCustomer(values), message)) setForm(null)
  }

  // Customers with bills are only archived, so their invoices keep an account.
  const removeCustomer = (customer) => {
    const hasBills = billsOf(bills, customer.id).length > 0
    confirm({
      title: `${hasBills ? 'Archive' : 'Delete'} ${customer.name}?`,
      message: hasBills
        ? 'They will no longer be offered when billing. Their bills and payments are kept, and you can restore them later.'
        : 'This customer has no bills. This cannot be undone.',
      confirmLabel: hasBills ? 'Archive' : 'Delete',
      onConfirm: () => {
        if (hasBills) {
          const fields = { id: customer.id, archived: true }
          report(shop.saveCustomer(fields), `${customer.name} archived`)
        } else if (report(shop.deleteCustomer(customer.id), `${customer.name} deleted`)) {
          window.location.hash = '#/customers'
        }
      },
    })
  }

  const formDialog = form && (
    <CustomerForm
      customer={form.customer}
      customers={customers}
      onSave={submitForm}
      onClose={() => setForm(null)}
    />
  )

  const selected = customerId && find(customers, customerId)
  if (selected) {
    return (
      <>
        <CustomerDetails
          key={selected.id}
          customer={selected}
          shop={shop}
          billActions={billActions}
          onEdit={() => setForm({ customer: selected })}
          onRemove={() => removeCustomer(selected)}
          onPay={() => onPay(selected.id)}
          confirm={confirm}
          report={report}
        />
        {formDialog}
      </>
    )
  }

  const text = query.trim().toLowerCase()
  const visible = customers.filter(
    (c) =>
      (showArchived || !c.archived) &&
      [c.name, c.contactPerson, c.mobile].some((value) =>
        value.toLowerCase().includes(text),
      ),
  )
  return (
    <main className="page">
      <div className="page__head">
        <Typography variant="h1">Wholesale customers</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setForm({})}>
          Add customer
        </Button>
      </div>
      <div className="surface">
        <div className="toolbar">
          <SearchBar label="Search name or mobile" value={query} onChange={setQuery} />
          <FormControlLabel
            control={
              <Switch
                checked={showArchived}
                onChange={(event) => setShowArchived(event.target.checked)}
              />
            }
            label="Show archived"
          />
        </div>
        {customers.length === 0 ? (
          <EmptyState title="No wholesale customers yet">
            Add the hotels and businesses that buy from you in bulk.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState title="No matching customers">Try another name or number.</EmptyState>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Business</TableCell>
                  <TableCell>Contact person</TableCell>
                  <TableCell>Mobile</TableCell>
                  <TableCell align="right">Bills</TableCell>
                  <TableCell align="right">Amount owed</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.map((c) => {
                  const due = dueOf(c.id)
                  return (
                    <TableRow key={c.id} hover>
                      <TableCell>
                        <Link href={`#/customers/${c.id}`} sx={{ fontWeight: 600 }}>
                          {c.name}
                        </Link>
                        {c.archived && ' (archived)'}
                      </TableCell>
                      <TableCell>{c.contactPerson}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{c.mobile}</TableCell>
                      <TableCell align="right">{billsOf(bills, c.id).length}</TableCell>
                      <TableCell
                        align="right"
                        className={due > 0 ? 'is-due' : undefined}
                        sx={{ fontWeight: 600 }}
                      >
                        {formatMoney(due)}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Button size="small" disabled={due === 0} onClick={() => onPay(c.id)}>
                          Record payment
                        </Button>
                        <Button size="small" href={`#/customers/${c.id}`}>
                          Open
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </div>
      {formDialog}
    </main>
  )
}
