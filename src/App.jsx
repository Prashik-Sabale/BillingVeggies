import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { PrintableReceipt } from './components/billing/PrintableReceipt.jsx'
import { ReceiptDialog } from './components/billing/ReceiptDialog.jsx'
import { ConfirmDialog } from './components/common/ConfirmDialog.jsx'
import { Header } from './components/common/Header.jsx'
import { Notification } from './components/common/Notification.jsx'
import { SAMPLE_VEGETABLES } from './data/vegetableData.js'
import { useCart } from './hooks/useCart.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { Billing } from './pages/Billing.jsx'
import { BillingHistory } from './pages/BillingHistory.jsx'
import { Products } from './pages/Products.jsx'
import { focusSoon, hasMouse } from './utils/focus.js'
import { formatMoney } from './utils/format.js'
import { createBill, nextInvoice } from './utils/invoiceGenerator.js'
import { printReceipt } from './utils/printReceipt.js'

const PAGES = ['billing', 'products', 'history']
const NO_BILLS = []

function subscribeToHash(callback) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
function usePage() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash)
  const page = hash.replace('#/', '')
  return PAGES.includes(page) ? page : 'billing'
}

export default function App() {
  const page = usePage()
  const [products, setProducts] = useLocalStorage('vegpos.products', SAMPLE_VEGETABLES)
  const [bills, setBills] = useLocalStorage('vegpos.bills', NO_BILLS)
  const [counter, setCounter] = useLocalStorage('vegpos.invoiceCounter', null)
  const [paper, setPaper] = useLocalStorage('vegpos.paper', 'thermal')
  const billing = useCart()
  const searchRef = useRef(null)

  const [toast, setToast] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [previewed, setPreviewed] = useState(null)
  const [printed, setPrinted] = useState(null)

  const notify = useCallback(
    (next) => setToast({ id: crypto.randomUUID?.() ?? Date.now(), ...next }),
    [],
  )

  const print = (bill) => {
    // The receipt has to be on the page before the print dialog opens.
    flushSync(() => setPrinted(bill))
    printReceipt(paper)
  }

  const saveBill = (cart) => {
    const now = Date.now()
    let bill
    let nextCounter
    const saved = setBills((list) => {
      const invoice = nextInvoice(list, counter, now)
      nextCounter = invoice.counter
      bill = createBill(cart, invoice.billNumber, now)
      return [bill, ...list]
    })
    if (!saved) {
      notify({
        message:
          'The sale was not saved because browser storage is full or blocked. Your cart is unchanged.',
        severity: 'error',
      })
      return false
    }
    setCounter(nextCounter)
    notify({
      message: `Sale completed. ${bill.billNumber}, ${formatMoney(bill.grandTotal)}`,
      actionLabel: 'Print',
      onAction: () => print(bill),
    })
    return true
  }

  const closePreview = () => {
    setPreviewed(null)
    // Otherwise focus stays on the print button and the next Enter reopens this.
    if (page === 'billing' && hasMouse()) focusSoon(() => searchRef.current)
  }

  const markPaid = (bill) => {
    const paid = {
      ...bill,
      amountReceived: bill.grandTotal,
      balance: 0,
      change: 0,
      paymentStatus: 'paid',
    }
    const saved = setBills((list) =>
      list.map((b) => (b.billNumber === bill.billNumber ? paid : b)),
    )
    if (saved) setPreviewed(paid)
    notify(
      saved
        ? { message: `${bill.billNumber} marked as paid` }
        : { message: 'Could not update the bill', severity: 'error' },
    )
  }

  const shared = { confirm: setConfirmation, notify }
  return (
    <>
      <Header page={page} />
      {page === 'billing' && (
        <Billing
          products={products}
          billing={billing}
          searchRef={searchRef}
          lastBill={bills[0]}
          onSave={saveBill}
          onPreview={setPreviewed}
          {...shared}
        />
      )}
      {page === 'products' && (
        <Products products={products} setProducts={setProducts} {...shared} />
      )}
      {page === 'history' && (
        <BillingHistory
          bills={bills}
          setBills={setBills}
          onView={setPreviewed}
          onReprint={print}
          {...shared}
        />
      )}

      <ReceiptDialog
        bill={previewed}
        paper={paper}
        onPaper={setPaper}
        onPrint={print}
        onMarkPaid={markPaid}
        onClose={closePreview}
      />
      <ConfirmDialog request={confirmation} onClose={() => setConfirmation(null)} />
      <Notification toast={toast} onClose={() => setToast(null)} />
      {printed &&
        createPortal(
          <PrintableReceipt bill={printed} paper={paper} />,
          document.getElementById('print-root'),
        )}
    </>
  )
}
