import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import { isPositive, parseNumber, unitLabel } from '../../utils/billingCalculations.js'
import { formatMoney } from '../../utils/format.js'
import { priceFor } from '../../utils/pricing.js'
import { NumberField } from '../common/NumberField.jsx'

export function SpecialPrices({ customer, products, onSave }) {
  const [product, setProduct] = useState(null)
  const [price, setPrice] = useState('')
  const prices = customer.specialPrices ?? {}
  const listed = products.filter((p) => p.id in prices)

  const add = (event) => {
    event.preventDefault()
    if (!product || !isPositive(price)) return
    if (onSave({ ...prices, [product.id]: parseNumber(price) })) {
      setProduct(null)
      setPrice('')
    }
  }
  const removePrice = (id) =>
    onSave(Object.fromEntries(Object.entries(prices).filter(([key]) => key !== id)))

  return (
    <>
      <form className="toolbar" onSubmit={add}>
        <Autocomplete
          size="small"
          sx={{ flex: '1 1 200px' }}
          options={products}
          value={product}
          onChange={(_, next) => setProduct(next)}
          getOptionLabel={(option) => option.name}
          getOptionKey={(option) => option.id}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          renderInput={(params) => <TextField {...params} label="Vegetable" />}
        />
        <NumberField
          label="Special price (₹)"
          value={price}
          onChange={setPrice}
          sx={{ width: 150 }}
        />
        <Button type="submit" variant="outlined" disabled={!product || !isPositive(price)}>
          Set price
        </Button>
      </form>
      {listed.length === 0 ? (
        <p className="hint">
          None set. This customer pays the normal wholesale price for everything.
        </p>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Vegetable</TableCell>
                <TableCell align="right">Normal wholesale</TableCell>
                <TableCell align="right">Special price</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {listed.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    {p.name} (per {unitLabel(p.unit)})
                  </TableCell>
                  <TableCell align="right">
                    {formatMoney(priceFor(p, 'wholesale', null).price)}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    {formatMoney(prices[p.id])}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      color="error"
                      aria-label={`Remove special price for ${p.name}`}
                      onClick={() => removePrice(p.id)}
                    >
                      <DeleteOutlined />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  )
}
