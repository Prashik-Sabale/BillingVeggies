import { useEffect, useRef } from 'react'
import Add from '@mui/icons-material/Add'
import { formatMoney } from '../../utils/format.js'
import { unitLabel } from '../../utils/billingCalculations.js'
import { VegetableIcon } from '../common/VegetableIcon.jsx'

export function ProductCard({ product, price, priceNote, quantity, active, onAdd }) {
  const ref = useRef(null)
  useEffect(() => {
    if (active) ref.current.scrollIntoView({ block: 'nearest' })
  }, [active])

  const unit = unitLabel(product.unit)
  return (
    <button
      ref={ref}
      type="button"
      className={active ? 'tile tile--active' : 'tile'}
      aria-label={`Add ${product.name}, ${formatMoney(price)} per ${unit}`}
      onClick={() => onAdd(product)}
    >
      {quantity !== undefined && (
        <span className="tile__count">
          {quantity || 0} {unit}
        </span>
      )}
      <VegetableIcon name={product.icon} size={56} />
      <span className="tile__name">{product.name}</span>
      {priceNote && <span className="tile__note">{priceNote}</span>}
      <span className="tile__foot">
        <span className="tile__price">
          <b>{formatMoney(price)}</b> <small>/ {unit}</small>
        </span>
        <span className="tile__add">
          <Add fontSize="small" />
        </span>
      </span>
    </button>
  )
}
