import { useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { accountDue, allocate } from '../../utils/accounts.js'
import { parseNumber } from '../../utils/billingCalculations.js'
import { formatMoney, PAYMENT_METHODS } from '../../utils/format.js'
import { NumberField } from '../common/NumberField.jsx'

const METHODS = Object.entries(PAYMENT_METHODS).filter(([value]) => value !== 'credit')

/** Without billNumber the payment clears the customer's oldest bills first. */
export function PaymentDialog({ customer, billNumber, bills, onSave, onClose }) {
  const due = billNumber
    ? bills.find((bill) => bill.billNumber === billNumber).balance
    : accountDue(bills, customer.id)
  const [amount, setAmount] = useState(billNumber ? String(due) : '')
  const [method, setMethod] = useState('cash')
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const { allocations = [], error } = allocate(
    bills,
    customer.id,
    parseNumber(amount),
    billNumber,
  )
  const showError = Boolean(error) && (submitted || amount !== '')

  const submit = (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (!error) onSave({ amount: parseNumber(amount), method, note: note.trim() })
  }

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="payment-title">
      <form onSubmit={submit} noValidate>
        <DialogTitle id="payment-title">Payment from {customer.name}</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography>
              {billNumber ? `Due on ${billNumber}` : 'Total due'}: <b>{formatMoney(due)}</b>
            </Typography>
            <Stack direction="row" spacing={2}>
              <NumberField
                autoFocus
                fullWidth
                label="Amount received (₹)"
                value={amount}
                onChange={setAmount}
                error={showError}
                helperText={showError && error}
              />
              <TextField
                select
                fullWidth
                label="Paid by"
                value={method}
                onChange={(event) => setMethod(event.target.value)}
              >
                {METHODS.map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              label="Note (optional)"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            {allocations.length > 0 && (
              <dl className="rows">
                {allocations.map((part) => (
                  <div key={part.billNumber} className="rows__row">
                    <dt>{part.billNumber}</dt>
                    <dd>{formatMoney(part.amount)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            Save payment
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
