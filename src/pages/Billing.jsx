import { useCallback, useEffect, useEffectEvent, useRef } from 'react'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { BillingCart } from '../components/billing/BillingCart.jsx'
import { BillingSummary } from '../components/billing/BillingSummary.jsx'
import { PaymentSection } from '../components/billing/PaymentSection.jsx'
import { ProductGrid } from '../components/billing/ProductGrid.jsx'
import { focusSoon, hasMouse, quantityInputId } from '../utils/focus.js'
import { formatMoney } from '../utils/format.js'
import { createBill } from '../utils/invoiceGenerator.js'

export function Billing({ products, billing, searchRef, lastBill, onSave, onPreview, confirm, notify }) {
  const { cart, totals, payment, error } = billing
  const billRef = useRef(null)
  const isEmpty = cart.items.length === 0

  const focusSearch = useCallback(() => focusSoon(() => searchRef.current), [searchRef])

  useEffect(() => {
    if (hasMouse()) focusSearch()
  }, [focusSearch])

  const addProduct = (product, fromKeyboard) => {
    billing.addProduct(product)
    if (fromKeyboard || hasMouse()) {
      focusSoon(() => {
        const input = document.getElementById(quantityInputId(product.id))
        // Selecting again covers a repeat add, when the field already has focus.
        input?.select()
        return input
      })
    }
  }

  const discardBill = ({ title, confirmLabel, warning, done }) => {
    if (isEmpty) {
      billing.reset()
      focusSearch()
      return
    }
    confirm({
      title,
      message: `This removes ${cart.items.length} item(s) worth ${formatMoney(totals.subtotal)} from the bill. ${warning}`,
      confirmLabel,
      onConfirm: () => {
        billing.reset()
        notify({ message: done })
        focusSearch()
      },
    })
  }
  const newBill = () =>
    discardBill({
      title: 'Start a new bill?',
      confirmLabel: 'Start new bill',
      warning: 'The current bill will not be saved.',
      done: 'New bill started',
    })
  const clearCart = () =>
    discardBill({
      title: 'Clear the cart?',
      confirmLabel: 'Clear cart',
      warning: 'This cannot be undone.',
      done: 'Cart cleared',
    })

  const saveSale = () => {
    if (onSave(cart)) {
      billing.reset()
      focusSearch()
    }
  }

  const completeSale = () => {
    if (error) {
      notify({ message: error, severity: 'error' })
    } else if (payment.balance > 0) {
      confirm({
        title: `${formatMoney(payment.balance)} is still due`,
        message: `Save this bill as ${payment.status === 'unpaid' ? 'unpaid' : 'partly paid'}? You can mark it as paid later in History.`,
        confirmLabel: 'Save with balance due',
        destructive: false,
        onConfirm: saveSale,
      })
    } else {
      saveSale()
    }
  }

  // With items in the cart this prints an estimate; after a sale, that sale's bill.
  const printBill = () => {
    if (isEmpty) {
      if (lastBill) onPreview(lastBill)
      else notify({ message: 'There is no bill to print yet', severity: 'info' })
    } else if (error) {
      notify({ message: error, severity: 'error' })
    } else {
      onPreview(createBill(cart, null, Date.now()))
    }
  }

  const onShortcut = useEffectEvent((event) => {
    if (event.repeat || document.querySelector('[role="dialog"]')) return
    const key = event.altKey ? `Alt+${event.code}` : event.key
    const action = {
      F2: focusSearch,
      F9: completeSale,
      'Alt+KeyN': newBill,
      'Alt+KeyC': clearCart,
      'Alt+KeyP': printBill,
    }[key]
    if (action) {
      event.preventDefault()
      action()
    }
  })
  useEffect(() => {
    const listener = (event) => onShortcut(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <main className="billing">
      <ProductGrid
        products={products}
        items={cart.items}
        searchRef={searchRef}
        onAdd={addProduct}
      />

      <section className="bill surface" ref={billRef} aria-label="Current bill">
        <div className="bill__head">
          <Typography variant="h2">Current bill</Typography>
          <Button size="small" color="error" disabled={isEmpty} onClick={clearCart} title="Alt+C">
            Clear cart
          </Button>
          <Button size="small" variant="outlined" onClick={newBill} title="Alt+N">
            New bill
          </Button>
        </div>
        <BillingCart
          items={cart.items}
          onChange={billing.setItem}
          onStep={billing.stepQuantity}
          onRemove={billing.removeItem}
          onDone={focusSearch}
        />
        <div className="checkout">
          <BillingSummary cart={cart} totals={totals} onDiscount={billing.setDiscount} />
          <PaymentSection
            cart={cart}
            grandTotal={totals.grandTotal}
            payment={payment}
            onPayment={billing.setPayment}
          />
        </div>
        <div className="payable">
          <div>
            <div className="payable__label">Grand total</div>
            <div className="payable__total" data-testid="grand-total">
              {formatMoney(totals.grandTotal)}
            </div>
          </div>
          <Button
            size="large"
            variant="outlined"
            color="inherit"
            disabled={isEmpty && !lastBill}
            onClick={printBill}
            title="Alt+P"
          >
            {isEmpty && lastBill ? 'Print last bill' : 'Print bill'}
          </Button>
          <Button
            size="large"
            variant="contained"
            color="secondary"
            disabled={isEmpty}
            onClick={completeSale}
            title="F9"
            sx={{ '&.Mui-disabled': { bgcolor: '#3b6d4d', color: '#c4d8c6' } }}
          >
            Complete sale (F9)
          </Button>
        </div>
      </section>

      {!isEmpty && (
        <button
          type="button"
          className="jump"
          onClick={() => billRef.current.scrollIntoView({ block: 'start' })}
        >
          <span>View bill ({cart.items.length})</span>
          <span>{formatMoney(totals.grandTotal)}</span>
        </button>
      )}
    </main>
  )
}
