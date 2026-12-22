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

/** Market prices change daily, so they can be edited straight from the list. */
function PriceCell({ product, onSave }) {
  const [draft, setDraft] = useState(null)
  const finish = () => {
    if (isPositive(draft) && parseNumber(draft) !== product.price) {
      onSave(parseNumber(draft))
    }
    setDraft(null)
  }
  return (
    <NumberField
      value={draft ?? String(product.price)}
      onChange={setDraft}
      onBlur={() => draft !== null && finish()}
      onKeyDown={(event) => event.key === 'Enter' && event.target.blur()}
      error={draft !== null && !isPositive(draft)}
      ariaLabel={`Default price of ${product.name} in rupees`}
      sx={{ width: 96 }}
      htmlInput={{ style: { textAlign: 'right', padding: '6px 10px' } }}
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
            <TableCell>Default price (₹)</TableCell>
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
                  product={product}
                  onSave={(price) => onUpdate({ ...product, price })}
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
