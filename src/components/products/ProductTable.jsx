import { useState } from 'react'
import IconButton from '@mui/material/IconButton'
import Switch from '@mui/material/Switch'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import { isPositive, parseNumber, unitLabel } from '../../utils/billingCalculations.js'
import { NumberField } from '../common/NumberField.jsx'
import { VegetableIcon } from '../common/VegetableIcon.jsx'

/**
 * Market prices change daily, so they can be edited straight from the list.
 * An optional price can be cleared, which saves null.
 */
function PriceCell({ price, label, optional = false, onSave }) {
  const [draft, setDraft] = useState(null)
  const finish = () => {
    if (draft === '' && optional) {
      if (price) onSave(null)
    } else if (isPositive(draft) && parseNumber(draft) !== price) {
      onSave(parseNumber(draft))
    }
    setDraft(null)
  }
  return (
    <NumberField
      value={draft ?? String(price ?? '')}
      onChange={setDraft}
      onBlur={() => draft !== null && finish()}
      onKeyDown={(event) => event.key === 'Enter' && event.target.blur()}
      error={draft !== null && !isPositive(draft) && !(optional && draft === '')}
      ariaLabel={label}
      sx={{ width: 96 }}
      htmlInput={{
        placeholder: optional ? 'Not set' : undefined,
        style: { textAlign: 'right', padding: '6px 10px' },
      }}
    />
  )
}

export function ProductTable({ products, onUpdate, onEdit, onDelete }) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Vegetable</TableCell>
            <TableCell>Retail price (₹)</TableCell>
            <TableCell>Wholesale price (₹)</TableCell>
            <TableCell>Unit</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Active</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id} hover>
              <TableCell>
                <div className="product-cell">
                  <VegetableIcon name={product.icon} size={34} />
                  {product.name}
                </div>
              </TableCell>
              <TableCell>
                <PriceCell
                  price={product.price}
                  label={`Retail price of ${product.name} in rupees`}
                  onSave={(price) => onUpdate({ ...product, price })}
                />
              </TableCell>
              <TableCell>
                <PriceCell
                  optional
                  price={product.wholesalePrice}
                  label={`Wholesale price of ${product.name} in rupees`}
                  onSave={(wholesalePrice) => onUpdate({ ...product, wholesalePrice })}
                />
              </TableCell>
              <TableCell>{unitLabel(product.unit)}</TableCell>
              <TableCell>{product.category}</TableCell>
              <TableCell>
                <Switch
                  checked={product.active}
                  onChange={(event) =>
                    onUpdate({ ...product, active: event.target.checked })
                  }
                  slotProps={{ input: { 'aria-label': `${product.name} is active` } }}
                />
              </TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                <IconButton aria-label={`Edit ${product.name}`} onClick={() => onEdit(product)}>
                  <EditOutlined />
                </IconButton>
                <IconButton
                  color="error"
                  aria-label={`Delete ${product.name}`}
                  onClick={() => onDelete(product)}
                >
                  <DeleteOutlined />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
