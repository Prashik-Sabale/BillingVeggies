import { useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { CATEGORIES, SAMPLE_VEGETABLES, UNITS } from '../../data/vegetableData.js'
import { isPositive, parseNumber } from '../../utils/billingCalculations.js'
import { NumberField } from '../common/NumberField.jsx'
import { VegetableIcon } from '../common/VegetableIcon.jsx'

const BLANK = {
  name: '',
  price: '',
  wholesalePrice: '',
  unit: 'kg',
  category: CATEGORIES[0],
  icon: 'generic',
  active: true,
}
const ICONS = [
  { icon: 'generic', name: 'Basket' },
  ...SAMPLE_VEGETABLES.map(({ icon, name }) => ({ icon, name })),
]

/** Mount with a key per product, so each opening starts from fresh values. */
export function ProductForm({ product, products, onSave, onClose }) {
  const [values, setValues] = useState(() => ({
    ...BLANK,
    ...product,
    price: product ? String(product.price) : '',
    wholesalePrice: String(product?.wholesalePrice ?? ''),
  }))
  const [submitted, setSubmitted] = useState(false)
  const set = (field) => (value) => setValues((v) => ({ ...v, [field]: value }))

  const name = values.name.trim().replace(/\s+/g, ' ')
  const isDuplicate = products.some(
    (other) =>
      other.id !== product?.id &&
      other.name.toLowerCase() === name.toLowerCase(),
  )
  const nameError = !name
    ? 'Enter a name'
    : isDuplicate
      ? `${name} is already in the list`
      : ''
  const priceError = isPositive(values.price) ? '' : 'Enter a price above ₹0'

  const wholesaleError =
    values.wholesalePrice === '' || isPositive(values.wholesalePrice)
      ? ''
      : 'Enter a price above ₹0, or leave it blank'

  const submit = (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (nameError || priceError || wholesaleError) return
    onSave({
      ...values,
      id: product?.id ?? crypto.randomUUID?.() ?? `product-${Date.now()}`,
      name,
      price: parseNumber(values.price),
      wholesalePrice:
        values.wholesalePrice === '' ? null : parseNumber(values.wholesalePrice),
    })
  }

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="form-title">
      <form onSubmit={submit} noValidate>
        <DialogTitle id="form-title">
          {product ? `Edit ${product.name}` : 'Add vegetable'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              autoFocus
              label="Name"
              value={values.name}
              onChange={(event) => set('name')(event.target.value)}
              error={submitted && Boolean(nameError)}
              helperText={submitted && nameError}
              slotProps={{ htmlInput: { maxLength: 40 } }}
            />
            <Stack direction="row" spacing={2}>
              <NumberField
                fullWidth
                label="Retail price (₹)"
                value={values.price}
                onChange={set('price')}
                error={submitted && Boolean(priceError)}
                helperText={submitted && priceError}
              />
              <NumberField
                fullWidth
                label="Wholesale price (₹)"
                value={values.wholesalePrice}
                onChange={set('wholesalePrice')}
                error={submitted && Boolean(wholesaleError)}
                helperText={(submitted && wholesaleError) || 'Blank uses retail price'}
              />
            </Stack>
            <TextField
              select
              label="Unit"
              value={values.unit}
              onChange={(event) => set('unit')(event.target.value)}
            >
              {Object.entries(UNITS).map(([unit, { label }]) => (
                <MenuItem key={unit} value={unit}>
                  {label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Category"
              value={values.category}
              onChange={(event) => set('category')(event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
            <fieldset className="icon-choices">
              <legend>Picture</legend>
              {ICONS.map(({ icon, name: label }) => (
                <button
                  key={icon}
                  type="button"
                  aria-label={`${label} picture`}
                  aria-pressed={values.icon === icon}
                  onClick={() => set('icon')(icon)}
                >
                  <VegetableIcon name={icon} size={30} />
                </button>
              ))}
            </fieldset>
            <FormControlLabel
              control={
                <Switch
                  checked={values.active}
                  onChange={(event) => set('active')(event.target.checked)}
                />
              }
              label="Show on billing screen"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {product ? 'Save changes' : 'Add vegetable'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
