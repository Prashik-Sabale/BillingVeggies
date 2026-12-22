import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { quantityByUnit, unitLabel } from '../../utils/billingCalculations.js'
import { formatMoney } from '../../utils/format.js'
import { NumberField } from '../common/NumberField.jsx'

export function BillingSummary({ cart, totals, onDiscount }) {
  const quantity = quantityByUnit(cart.items)
    .map((total) => `${total.quantity} ${unitLabel(total.unit)}`)
    .join(', ')
  return (
    <section aria-label="Bill summary">
      <dl className="rows">
        <dt>Total items</dt>
        <dd>{totals.itemCount}</dd>
        <dt>Total quantity</dt>
        <dd>{quantity || '0'}</dd>
        <dt>Subtotal</dt>
        <dd>{formatMoney(totals.subtotal)}</dd>
      </dl>
      <div className="discount">
        <NumberField
          label="Discount"
          fullWidth
          value={cart.discountValue}
          onChange={(discountValue) => onDiscount({ discountValue })}
          error={Boolean(totals.discountError)}
          helperText={totals.discountError}
        />
        <ToggleButtonGroup
          exclusive
          size="small"
          color="primary"
          value={cart.discountType}
          onChange={(_, type) => type && onDiscount({ discountType: type })}
          aria-label="Discount type"
          sx={{ height: 40 }}
        >
          <ToggleButton value="amount" aria-label="Discount in rupees" sx={{ width: 40 }}>
            ₹
          </ToggleButton>
          <ToggleButton value="percent" aria-label="Discount in percent" sx={{ width: 40 }}>
            %
          </ToggleButton>
        </ToggleButtonGroup>
      </div>
      <dl className="rows">
        <dt>Discount applied</dt>
        <dd>{formatMoney(totals.discount)}</dd>
      </dl>
    </section>
  )
}
