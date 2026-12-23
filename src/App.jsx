import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { PrintableReceipt } from './components/billing/PrintableReceipt.jsx'
import { ReceiptDialog } from './components/billing/ReceiptDialog.jsx'
import { WhatsAppDialog } from './components/billing/WhatsAppDialog.jsx'
import { ConfirmDialog } from './components/common/ConfirmDialog.jsx'
import { Header } from './components/common/Header.jsx'
import { Notification } from './components/common/Notification.jsx'
import { PaymentDialog } from './components/customers/PaymentDialog.jsx'
import { useCart } from './hooks/useCart.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useShopData } from './hooks/useShopData.js'
import { Billing } from './pages/Billing.jsx'
import { BillingHistory } from './pages/BillingHistory.jsx'
import { Customers } from './pages/Customers.jsx'
import { Products } from './pages/Products.jsx'
import { Reports } from './pages/Reports.jsx'
import { focusSoon, hasMouse } from './utils/focus.js'
import { formatMoney } from './utils/format.js'
import { isWholesale } from './utils/invoiceGenerator.js'
import { createInvoicePdf, pdfName } from './utils/invoicePdf.js'
import { downloadFile } from './utils/download.js'
import { printReceipt } from './utils/printReceipt.js'
import { find, KEYS } from './utils/storage.js'

const PAGES = ['billing', 'products', 'customers', 'history', 'reports']

function subscribeToHash(callback) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
/** "#/customers/42" is page "customers" with id "42". */
function useRoute() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash)
  const [page, id] = hash.replace('#/', '').split('/')
  return PAGES.includes(page) ? { page, id } : { page: 'billing' }
}

export default function App() {
  const { page, id } = useRoute()
  const shop = useShopData()
  const { bills, customers, dueOf } = shop
  const [paper, setPaper] = useLocalStorage(KEYS.paper, 'thermal')
  const [wholesalePaper, setWholesalePaper] = useLocalStorage(KEYS.wholesalePaper, 'a4')
  const billing = useCart()
  const searchRef = useRef(null)

  const [toast, setToast] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [previewed, setPreviewed] = useState(null)
  const [printed, setPrinted] = useState(null)
  const [sharing, setSharing] = useState(null)
  // { customerId, billNumber }: billNumber is set when paying one bill only.
  const [paying, setPaying] = useState(null)

  const notify = useCallback(
    (next) => setToast({ id: crypto.randomUUID?.() ?? Date.now(), ...next }),
    [],
  )
  /** Reports the result of a useShopData action. Returns true if it worked. */
  const report = ({ error }, message) => {
    notify(error ? { message: error, severity: 'error' } : { message })
    return !error
  }

  const paperFor = (bill) => (isWholesale(bill) ? wholesalePaper : paper)
  const print = (bill) => {
    // The receipt has to be on the page before the print dialog opens.
    flushSync(() => setPrinted(bill))
    printReceipt(paperFor(bill))
  }

  const downloadPdf = async (bill) => {
    try {
      downloadFile(await createInvoicePdf(bill, dueOf(bill.customer?.id)), pdfName(bill))
    } catch {
      notify({ message: 'Could not make the PDF. Try Print instead.', severity: 'error' })
    }
  }

  const saveBill = (cart, customer) => {
    const { error, bill } = shop.saveSale(cart, customer)
    if (error) {
      notify({
        message:
          'The sale was not saved because browser storage is full or blocked. Your cart is unchanged.',
        severity: 'error',
      })
      return false
    }
    const message = `Sale completed. ${bill.billNumber}, ${formatMoney(bill.grandTotal)}`
    // Walk-in billing stays fast: the next sale can start without closing anything.
    if (isWholesale(bill)) {
      setPreviewed(bill)
      notify({ message })
    } else {
      notify({
        message,
        actions: [
          { label: 'Print', run: () => print(bill) },
          { label: 'Send via WhatsApp', run: () => setSharing(bill) },
        ],
      })
    }
    return true
  }

  const closePreview = () => {
    setPreviewed(null)
    // Otherwise focus stays on the print button and the next Enter reopens this.
    if (page === 'billing' && hasMouse()) focusSoon(() => searchRef.current)
  }

  const settle = (bill) => {
    if (find(customers, bill.customer?.id)) {
      setPaying({ customerId: bill.customer.id, billNumber: bill.billNumber })
    } else {
      report(shop.markPaid(bill.billNumber), `${bill.billNumber} marked as paid`)
    }
  }

  const deleteBill = (bill) =>
    setConfirmation({
      title: `Delete ${bill.billNumber}?`,
      message: `This bill for ${formatMoney(bill.grandTotal)} will be removed from history and from the sales totals. This cannot be undone.`,
      confirmLabel: 'Delete',
      onConfirm: () =>
        report(shop.deleteBill(bill.billNumber), `${bill.billNumber} deleted`),
    })

  // Saved bills change when a payment comes in, so always show the current version.
  const current = (bill) =>
    bill?.billNumber ? bills.find((b) => b.billNumber === bill.billNumber) : bill
  const shown = current(previewed)
  const shared = current(sharing)
  const payer = paying && find(customers, paying.customerId)
  const onPaper = shown && isWholesale(shown) ? setWholesalePaper : setPaper

  const common = { confirm: setConfirmation, notify, report }
  const billActions = {
    onView: setPreviewed,
    onReprint: print,
    onShare: setSharing,
    onDelete: deleteBill,
  }
  return (
    <>
      <Header page={page} />
      {page === 'billing' && (
        <Billing
          shop={shop}
          billing={billing}
          searchRef={searchRef}
          onSave={saveBill}
          onPreview={setPreviewed}
          {...common}
        />
      )}
      {page === 'products' && (
        <Products products={shop.products} setProducts={shop.setProducts} {...common} />
      )}
      {page === 'customers' && (
        <Customers
          customerId={id}
          shop={shop}
          billActions={billActions}
          onPay={(customerId) => setPaying({ customerId })}
          {...common}
        />
      )}
      {page === 'history' && (
        <BillingHistory shop={shop} billActions={billActions} {...common} />
      )}
      {page === 'reports' && <Reports bills={bills} />}

      {shown && (
        <ReceiptDialog
          bill={shown}
          accountDue={dueOf(shown.customer?.id)}
          paper={paperFor(shown)}
          onPaper={onPaper}
          onPrint={print}
          onDownload={downloadPdf}
          onShare={setSharing}
          onSettle={settle}
          settleLabel={find(customers, shown.customer?.id) ? 'Record payment' : 'Mark as paid'}
          onClose={closePreview}
        />
      )}
      {payer && (
        <PaymentDialog
          customer={payer}
          billNumber={paying.billNumber}
          bills={bills}
          onSave={(payment) => {
            const saved = report(
              shop.recordPayment({ ...payment, ...paying }),
              `${formatMoney(payment.amount)} received from ${payer.name}`,
            )
            if (saved) setPaying(null)
          }}
          onClose={() => setPaying(null)}
        />
      )}
      {shared && (
        <WhatsAppDialog
          key={shared.billNumber}
          bill={shared}
          accountDue={dueOf(shared.customer?.id)}
          savedMobile={find(customers, shared.customer?.id)?.mobile ?? shared.customer?.mobile}
          onClose={() => setSharing(null)}
        />
      )}
      <ConfirmDialog request={confirmation} onClose={() => setConfirmation(null)} />
      <Notification toast={toast} onClose={() => setToast(null)} />
      {printed &&
        createPortal(
          <PrintableReceipt
            bill={printed}
            accountDue={dueOf(printed.customer?.id)}
            paper={paperFor(printed)}
          />,
          document.getElementById('print-root'),
        )}
    </>
  )
}
