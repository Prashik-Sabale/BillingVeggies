import { useState } from 'react'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Add from '@mui/icons-material/Add'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchBar } from '../components/common/SearchBar.jsx'
import { ProductForm } from '../components/products/ProductForm.jsx'
import { ProductTable } from '../components/products/ProductTable.jsx'
import { CATEGORIES, SAMPLE_VEGETABLES } from '../data/vegetableData.js'

const NOT_SAVED = {
  message: 'Could not save. Browser storage is full or blocked.',
  severity: 'error',
}

export function Products({ products, setProducts, confirm, notify }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  // null = closed, {} = adding, { product } = editing
  const [form, setForm] = useState(null)

  const save = (update, message) => {
    const saved = setProducts(update)
    notify(saved ? { message } : NOT_SAVED)
    return saved
  }
  const updateProduct = (product) =>
    save(
      (list) => list.map((p) => (p.id === product.id ? product : p)),
      `${product.name} updated`,
    )
  const submitForm = (product) => {
    const saved = form.product
      ? updateProduct(product)
      : save((list) => [...list, product], `${product.name} added`)
    if (saved) setForm(null)
  }
  const deleteProduct = (product) =>
    confirm({
      title: `Delete ${product.name}?`,
      message:
        'It will be removed from the billing screen. Saved bills are not affected. To hide it for now, switch off Active instead.',
      confirmLabel: 'Delete',
      onConfirm: () =>
        save(
          (list) => list.filter((p) => p.id !== product.id),
          `${product.name} deleted`,
        ),
    })

  const text = query.trim().toLowerCase()
  const visible = products.filter(
    (product) =>
      product.name.toLowerCase().includes(text) &&
      (category === 'all' || product.category === category),
  )

  return (
    <main className="page">
      <div className="page__head">
        <Typography variant="h1">Products</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setForm({})}>
          Add vegetable
        </Button>
      </div>
      <div className="surface">
        <div className="toolbar">
          <SearchBar label="Search vegetable" value={query} onChange={setQuery} />
          <TextField
            select
            label="Category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            sx={{ width: 210 }}
          >
            <MenuItem value="all">All Vegetables</MenuItem>
            {CATEGORIES.map((name) => (
              <MenuItem key={name} value={name}>
                {name}
              </MenuItem>
            ))}
          </TextField>
        </div>
        {products.length === 0 ? (
          <EmptyState
            title="No vegetables yet"
            action={
              <Button onClick={() => save(SAMPLE_VEGETABLES, 'Sample vegetables added')}>
                Load sample vegetables
              </Button>
            }
          >
            Add your first vegetable, or start from the sample list.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState title="No matching vegetables">
            Try another name or category.
          </EmptyState>
        ) : (
          <ProductTable
            products={visible}
            onUpdate={updateProduct}
            onEdit={(product) => setForm({ product })}
            onDelete={deleteProduct}
          />
        )}
      </div>
      {form && (
        <ProductForm
          key={form.product?.id ?? 'new'}
          product={form.product}
          products={products}
          onSave={submitForm}
          onClose={() => setForm(null)}
        />
      )}
    </main>
  )
}
