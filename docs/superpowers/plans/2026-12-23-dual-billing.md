# Dual Billing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Execution was approved with the design; run inline.

**Goal:** Retail and wholesale billing, customer credit, reports, PDF/WhatsApp and backup in the existing app.
**Architecture:** Pure rules in `src/utils` (tested with `node --test`); one storage module does all LocalStorage access, with all-or-nothing writes across keys; `useShopData` exposes records and actions to the pages.
**Tech Stack:** existing React/MUI/Day.js, plus jsPDF and html2canvas-pro (loaded on demand). The PDF is captured from the same invoice component that is printed, so ₹ and Indian scripts render correctly.
**Spec:** `docs/superpowers/specs/2026-12-23-dual-billing-design.md`

## Global Constraints
- LocalStorage only; existing `vegpos.*` keys keep their shape. Old bills without `billType` are retail.
- Existing tests and shortcuts keep working. Never say a WhatsApp invoice was "sent".

## Review Focus
- Payment larger than the amount owed: refused.
- Bill that has customer payments is deleted: refused until the payment is removed.
- Storage fills up halfway through a multi-key save: every key goes back.
- Damaged or foreign backup file: rejected, current data untouched.
- Restoring an older backup: invoice numbers already used today are not reissued.

## Data
- product: `+ wholesalePrice: number|null`
- customer: `{ id, name, contactPerson, mobile, address, gstin, specialPrices: {[productId]: number}, archived, createdAt }`
- bill: `+ billType, customer: {id,name,contactPerson,mobile,address,gstin}|null, gstRate, gstAmount`; item `+ discount`
- payment: `{ id, customerId, createdAt, amount, method, note, allocations: [{ billNumber, amount }] }`

## Tasks
Each: failing tests, implement, `npm test` passes.

- [x] **1. Calculations** (`billingCalculations.js`, `invoiceGenerator.js`; `tests/dual.test.js`): item discounts in `lineAmount`, `itemDiscount(item)`, GST in `calculateTotals`, `credit` in `calculatePayment`, `createBill(cart, billNumber, now, customer)`.
- [x] **2. Prices** (`pricing.js`): `priceFor(product, billType, customer) -> {price, source}`; `repriceItems(items, products, billType, customer)`.
- [x] **3. Phone, WhatsApp** (`phone.js`, `whatsapp.js`): `parsePhone(text) -> {digits, display, error}`; `invoiceMessage(bill, accountDue)`; `whatsappUrl(digits, message)`.
- [x] **4. Accounts** (`accounts.js`): `accountDue(bills, customerId)`, `allocate(bills, customerId, amount, billNumber?)`, `applyAllocations(bills, allocations, sign)`.
- [x] **5. Storage, backup** (`storage.js`, `backup.js`): `read`, `write`, `transaction(keys, fn)`, `insert/update/remove`; `createBackup`, `parseBackup(text) -> {data, error}`, `newerCounter`.
- [x] **6. Reports** (`reports.js`): `salesByPeriod`, `topProducts`, `topCustomers`, `pendingCustomers`.
- [x] **7. UI**: `useShopData`, `useCart`, Billing (type switch, customer picker, item discount, GST), Products (wholesale price), Customers, History, Reports, invoice, PDF, WhatsApp dialog, backup buttons.
- [x] **8. Verify** in a browser: retail sale, wholesale credit sale, lump-sum payment, PDF, WhatsApp link, backup round trip, old data, phone width; lint and build.
