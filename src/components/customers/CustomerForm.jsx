import { useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { parsePhone } from '../../utils/phone.js'

const BLANK = { name: '', contactPerson: '', mobile: '', address: '', gstin: '' }
const FIELDS = [
  { field: 'name', label: 'Business or hotel name', maxLength: 80 },
  { field: 'contactPerson', label: 'Contact person', maxLength: 60 },
  { field: 'mobile', label: 'Mobile (WhatsApp) number', maxLength: 20, type: 'tel' },
  { field: 'address', label: 'Business address', maxLength: 200, multiline: true },
  { field: 'gstin', label: 'GST number (optional)', maxLength: 15 },
]
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

/** Mount fresh for each opening. Leave customer out to add a new one. */
export function CustomerForm({ customer, customers, onSave, onClose }) {
  const [values, setValues] = useState(() => ({ ...BLANK, ...customer }))
  const [submitted, setSubmitted] = useState(false)

  const phone = parsePhone(values.mobile)
  const name = values.name.trim().replace(/\s+/g, ' ')
  const gstin = values.gstin.trim().toUpperCase()
  const isDuplicate = customers.some(
    (other) =>
      other.id !== customer?.id &&
      other.name.toLowerCase() === name.toLowerCase() &&
      other.mobile === phone.display,
  )
  const errors = {
    name: !name
      ? 'Enter a name'
      : isDuplicate
        ? 'A customer with this name and number already exists'
        : '',
    mobile: phone.error,
    gstin: gstin && !GSTIN.test(gstin) ? 'A GST number looks like 27ABCDE1234F1Z5' : '',
  }

  const submit = (event) => {
    event.preventDefault()
    // This form can open over the billing screen; keep the event inside it.
    event.stopPropagation()
    setSubmitted(true)
    if (Object.values(errors).some(Boolean)) return
    onSave({
      ...values,
      name,
      contactPerson: values.contactPerson.trim(),
      mobile: phone.display,
      address: values.address.trim(),
      gstin,
    })
  }

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="customer-title">
      <form onSubmit={submit} noValidate>
        <DialogTitle id="customer-title">
          {customer ? `Edit ${customer.name}` : 'Add wholesale customer'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {FIELDS.map(({ field, label, maxLength, ...props }, index) => (
              <TextField
                key={field}
                autoFocus={index === 0}
                label={label}
                value={values[field]}
                onChange={(event) =>
                  setValues((v) => ({ ...v, [field]: event.target.value }))
                }
                error={submitted && Boolean(errors[field])}
                helperText={submitted && errors[field]}
                slotProps={{ htmlInput: { maxLength, autoComplete: 'off' } }}
                {...props}
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {customer ? 'Save changes' : 'Add customer'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
