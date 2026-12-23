import { useState } from 'react'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import { CATEGORIES } from '../../data/vegetableData.js'
import { PRICE_NOTES } from '../../utils/pricing.js'
import { EmptyState } from '../common/EmptyState.jsx'
import { SearchBar } from '../common/SearchBar.jsx'
import { ProductCard } from './ProductCard.jsx'

const ALL = 'All Vegetables'

export function ProductGrid({ products, items, priceOf, searchRef, onAdd }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const [highlighted, setHighlighted] = useState(0)

  const text = query.trim().toLowerCase()
  const available = products.filter((product) => product.active)
  // Names starting with the typed text come first, so Enter picks the likely one.
  const matches = available
    .filter(
      ({ name, category: own }) =>
        (category === ALL || own === category) &&
        name.toLowerCase().includes(text),
    )
    .sort(
      (a, b) =>
        text &&
        b.name.toLowerCase().startsWith(text) -
          a.name.toLowerCase().startsWith(text),
    )
  const activeIndex = text ? Math.min(highlighted, matches.length - 1) : -1
  const quantities = new Map(items.map((i) => [i.productId, i.quantity]))

  const search = (value) => {
    setQuery(value)
    setHighlighted(0)
  }

  const add = (product, fromKeyboard) => {
    search('')
    onAdd(product, fromKeyboard)
  }

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && matches[activeIndex]) {
      event.preventDefault()
      add(matches[activeIndex], true)
    } else if (event.key === 'Escape') {
      search('')
    } else if (text && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      const move = event.key === 'ArrowDown' ? 1 : -1
      setHighlighted(
        Math.max(0, Math.min(activeIndex + move, matches.length - 1)),
      )
    }
  }

  return (
    <section className="picker" aria-label="Vegetables">
      <SearchBar
        label="Search vegetable, then press Enter (F2)"
        value={query}
        onChange={search}
        onKeyDown={onKeyDown}
        inputRef={searchRef}
      />
      <div className="picker__filters">
        {[ALL, ...CATEGORIES].map((name) => (
          <Chip
            key={name}
            label={name}
            color={category === name ? 'primary' : 'default'}
            aria-pressed={category === name}
            onClick={() => {
              setCategory(name)
              setHighlighted(0)
            }}
          />
        ))}
      </div>
      <div className="picker__scroll">
        {matches.length > 0 ? (
          <div className="tiles">
            {matches.map((product, index) => {
              const { price, source } = priceOf(product)
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  price={price}
                  priceNote={PRICE_NOTES[source]}
                  quantity={quantities.get(product.id)}
                  active={index === activeIndex}
                  onAdd={(chosen) => add(chosen, false)}
                />
              )
            })}
          </div>
        ) : available.length === 0 ? (
          <EmptyState
            title="No vegetables to sell yet"
            action={<Button href="#/products">Go to Products</Button>}
          >
            Add a vegetable, or switch one on, in Products.
          </EmptyState>
        ) : (
          <EmptyState
            title="No matching vegetables"
            action={
              <Button
                onClick={() => {
                  search('')
                  setCategory(ALL)
                }}
              >
                Show all vegetables
              </Button>
            }
          >
            Check the spelling or choose another category.
          </EmptyState>
        )}
      </div>
    </section>
  )
}
