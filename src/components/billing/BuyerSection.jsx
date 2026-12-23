import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Add from '@mui/icons-material/Add'
import { mobileError } from '../../utils/buyer.js'
import { formatMoney } from '../../utils/format.js'

export function BillTypeSwitch({ value, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      color="primary"
      value={value}
      onChange={(_, type) => type && onChange(type)}
      aria-label="Bill type"
    >
      <ToggleButton value="retail">Retail</ToggleButton>
      <ToggleButton value="wholesale">Wholesale</ToggleButton>
    </ToggleButtonGroup>
  )
}

const searchText = ({ name, contactPerson, mobile }) =>
  [name, contactPerson, mobile, mobile.replace(/\D/g, '')].join(' ').toLowerCase()

export function BuyerSection({ cart, customer, customers, due, onSelect, onAdd, onContact }) {
  if (cart.billType === 'retail') {
    const error = mobileError(cart.customerMobile)
    return (
      <div className="buyer">
        <TextField
          fullWidth
          label="Customer name (optional)"
          value={cart.customerName}
          onChange={(event) => onContact({ customerName: event.target.value })}
          slotProps={{ htmlInput: { maxLength: 60, autoComplete: 'off' } }}
        />
        <TextField
          fullWidth
          type="tel"
          label="Mobile (optional)"
          value={cart.customerMobile}
          onChange={(event) => onContact({ customerMobile: event.target.value })}
          error={Boolean(error)}
          title={error}
          slotProps={{ htmlInput: { maxLength: 20, autoComplete: 'off' } }}
        />
      </div>
    )
  }
  return (
    <div className="buyer">
      <Autocomplete
        fullWidth
        size="small"
        options={customers.filter((c) => !c.archived)}
        value={customer}
        onChange={(_, next) => onSelect(next)}
        getOptionLabel={(option) => option.name}
        getOptionKey={(option) => option.id}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        filterOptions={(options, { inputValue }) =>
          options.filter((o) => searchText(o).includes(inputValue.trim().toLowerCase()))
        }
        noOptionsText="No matching customer. Use New to add one."
        renderOption={({ key, ...props }, option) => (
          <li key={key} {...props}>
            <span className="buyer__option">
              {option.name}
              <small>{[option.contactPerson, option.mobile].filter(Boolean).join(', ')}</small>
            </span>
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Hotel or business"
            helperText={due > 0 ? `Already owes ${formatMoney(due)}` : undefined}
          />
        )}
      />
      <Button
        variant="outlined"
        startIcon={<Add />}
        onClick={onAdd}
        sx={{ height: 40, flex: 'none' }}
      >
        New
      </Button>
    </div>
  )
}
