import TextField from '@mui/material/TextField'
import { sanitizeDecimal } from '../../utils/billingCalculations.js'

/**
 * A text input that only accepts a positive decimal. Unlike type="number", its
 * value cannot be changed by accident with the mouse wheel.
 */
export function NumberField({
  value,
  onChange,
  decimals = 2,
  ariaLabel,
  htmlInput,
  ...props
}) {
  return (
    <TextField
      value={value}
      onChange={(event) => onChange(sanitizeDecimal(event.target.value, decimals))}
      onFocus={(event) => event.target.select()}
      slotProps={{
        htmlInput: {
          inputMode: 'decimal',
          autoComplete: 'off',
          'aria-label': ariaLabel,
          ...htmlInput,
        },
      }}
      {...props}
    />
  )
}
