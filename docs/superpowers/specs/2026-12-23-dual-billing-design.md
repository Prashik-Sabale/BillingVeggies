# Dual billing (retail and wholesale): design

**Why:** one app for walk-in customers and hotels, replacing separate tracking of hotel credit (our reading, agreed with the design).

**Goals:** two prices per product, wholesale customers with credit, separate invoices, PDF, WhatsApp hand-off, reports, backup.
**Non-goals:** login/roles, backend, automatic WhatsApp delivery, stock tracking.
**Failure would be:** slower retail billing, losing or misreading existing products and bills, a wrong outstanding balance, claiming an invoice was "sent".

## Approaches
- **Lump-sum customer payments, oldest bill first (chosen):** matches how hotels pay; needs allocations stored with each payment.
- Bill-by-bill payments: simpler, but the owner splits lump sums by hand.

## Behaviour
- **Billing:** Retail/Wholesale switch above the current bill. Switching reprices the cart, with a warning if prices were edited. Retail takes an optional name and mobile. Wholesale requires a customer; "Add new" is inline. Item-level and bill-level discounts.
- **Prices:** `price` stays the retail price; `wholesalePrice` is optional. Order for wholesale: customer special price, wholesale price, retail price (marked as such).
- **GST:** off by default, rate per bill, added after discounts.
- **Payment:** Cash, UPI, Card, Credit (wholesale only), Other (kept for old bills).
- **Customers:** profile, bills, payments, amount owed. Archived, not deleted, once they have bills.
- **Customer payments:** a lump sum clears the oldest bills first; it cannot exceed the amount owed. A single bill can still be marked paid.
- **History / Reports:** type, date, customer, invoice number, method and status filters; insights on a Reports page.
- **Invoices:** current receipt for retail, fuller A4 layout for wholesale; PDF made in the browser.
- **WhatsApp:** from the invoice and History. Check/edit number, download PDF, open wa.me with the message and a reminder to attach. Never says "sent".
- **Backup:** one JSON file; import is validated and confirmed before replacing data, and is all-or-nothing.

## Constraints
LocalStorage only. Existing `vegpos.*` keys and old bills (no type, customer or GST fields) keep working. Existing design language and keyboard shortcuts stay.
