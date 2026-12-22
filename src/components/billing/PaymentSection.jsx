import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import FormControlLabel from '@mui/material/FormControlLabel'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { suggestCash } from '../../utils/billingCalculations.js'
import { formatMoney, PAYMENT_METHODS } from '../../utils/format.js'
import { NumberField } from '../common/NumberField.jsx'

export function PaymentSection({ cart, grandTotal, payment, onPayment }) {
  const isCash = cart.paymentMethod === 'cash'
  return (
    <section className="payment" aria-label="Payment">
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        color="primary"
        value={cart.paymentMethod}
        onChange={(_, paymentMethod) =>
          paymentMethod && onPayment({ paymentMethod, amountReceived: '' })
        }
        aria-label="Payment method"
      >
        {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
          <ToggleButton key={value} value={value}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {isCash ? (
        <>
          <NumberField
            label="Amount received"
            value={cart.amountReceived}
            onChange={(amountReceived) => onPayment({ amountReceived })}
            helperText="Leave blank for exact cash"
          />
          <div className="payment__cash">
            {suggestCash(grandTotal).map((amount) => (
              <Chip
                key={amount}
                size="small"
                label={formatMoney(amount)}
                onClick={() => onPayment({ amountReceived: String(amount) })}
              />
            ))}
          </div>
        </>
      ) : (
        <FormControlLabel
          control={
            <Checkbox
              checked={cart.paymentConfirmed}
              disabled={grandTotal === 0}
              onChange={(event) =>
                onPayment({ paymentConfirmed: event.target.checked })
              }
            />
          }
          label={`Mark ${formatMoney(grandTotal)} as paid`}
        />
      )}

      <dl className="rows">
        {!isCash && (
          <>
            <dt>Amount received</dt>
            <dd>{formatMoney(payment.received)}</dd>
          </>
        )}
        {payment.balance > 0 ? (
          <>
            <dt className="is-due">Balance due</dt>
            <dd className="is-due">{formatMoney(payment.balance)}</dd>
          </>
        ) : (
          <>
            <dt>Change to return</dt>
            <dd>{formatMoney(payment.change)}</dd>
          </>
        )}
      </dl>
    </section>
  )
}
