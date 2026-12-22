import IconButton from '@mui/material/IconButton'
import Add from '@mui/icons-material/Add'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import Remove from '@mui/icons-material/Remove'
import { UNITS } from '../../data/vegetableData.js'
import {
  isPositive,
  lineAmount,
  parseNumber,
  unitLabel,
} from '../../utils/billingCalculations.js'
import { quantityInputId } from '../../utils/focus.js'
import { formatMoney } from '../../utils/format.js'
import { EmptyState } from '../common/EmptyState.jsx'
import { NumberField } from '../common/NumberField.jsx'

function CartRow({ item, onChange, onStep, onRemove, onDone }) {
  const { step } = UNITS[item.unit]
  const doneOnEnter = (event) => event.key === 'Enter' && onDone()
  return (
    <tr>
      <td className="cart__name">{item.name}</td>
      <td>
        <NumberField
          value={item.price}
          onChange={(price) => onChange({ price })}
          onKeyDown={doneOnEnter}
          error={!isPositive(item.price)}
          ariaLabel={`Price of ${item.name} in rupees`}
          sx={{ width: 78 }}
          htmlInput={{ style: { textAlign: 'right', padding: '6px 8px' } }}
        />
      </td>
      <td>
        <div className="stepper">
          <IconButton
            size="small"
            aria-label={`Decrease ${item.name}`}
            disabled={!(parseNumber(item.quantity) > step)}
            onClick={() => onStep(-step)}
          >
            <Remove fontSize="small" />
          </IconButton>
          <NumberField
            value={item.quantity}
            decimals={3}
            onChange={(quantity) => onChange({ quantity })}
            onKeyDown={doneOnEnter}
            error={!isPositive(item.quantity)}
            ariaLabel={`Quantity of ${item.name}`}
            sx={{ width: 72 }}
            htmlInput={{
              id: quantityInputId(item.productId),
              style: { textAlign: 'center', padding: '6px' },
            }}
          />
          <IconButton
            size="small"
            aria-label={`Increase ${item.name}`}
            onClick={() => onStep(step)}
          >
            <Add fontSize="small" />
          </IconButton>
        </div>
      </td>
      <td>{unitLabel(item.unit)}</td>
      <td className="num cart__amount">{formatMoney(lineAmount(item))}</td>
      <td>
        <IconButton
          size="small"
          color="error"
          aria-label={`Remove ${item.name}`}
          onClick={onRemove}
        >
          <DeleteOutlined fontSize="small" />
        </IconButton>
      </td>
    </tr>
  )
}

export function BillingCart({ items, onChange, onStep, onRemove, onDone }) {
  if (items.length === 0) {
    return (
      <div className="bill__items">
        <EmptyState title="The bill is empty">
          Tap a vegetable, or type its name and press Enter.
        </EmptyState>
      </div>
    )
  }
  return (
    <div className="bill__items">
      <table className="cart">
        <thead>
          <tr>
            <th>Vegetable</th>
            <th>Price (₹)</th>
            <th>Quantity</th>
            <th>Unit</th>
            <th className="num">Amount</th>
            <th aria-label="Action" />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <CartRow
              key={item.productId}
              item={item}
              onChange={(fields) => onChange(item.productId, fields)}
              onStep={(step) => onStep(item.productId, step)}
              onRemove={() => onRemove(item.productId)}
              onDone={onDone}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
