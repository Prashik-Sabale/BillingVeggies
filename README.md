# Mahakal Vegetable Store billing

A browser-based billing (POS) app for a vegetable shop. React, Vite, Material UI, Day.js. No backend: everything is stored in the browser's LocalStorage.

```
npm install
npm run dev      # start the app
npm test         # calculation and invoice tests
npm run lint
npm run build    # production files in dist/
```

## Where to change things

- Store name, address, phone, GSTIN: `src/data/storeInfo.js`
- Starting vegetables, units, categories: `src/data/vegetableData.js` (used only until products are first saved in the browser)
- Colours and type: `src/styles/theme.js`
- Calculations: `src/utils/billingCalculations.js`
- Retail, wholesale and special prices: `src/utils/pricing.js`
- Customer payments and balances: `src/utils/accounts.js`
- Everything saved in the browser: `src/utils/storage.js` and `src/hooks/useShopData.js`
- WhatsApp message: `src/utils/whatsapp.js`

## Retail and wholesale

- **Retail** uses the retail price and needs no customer. **Wholesale** needs a customer and uses their special price, then the wholesale price. If neither is set it uses the retail price and says so.
- Wholesale bills start on Credit. "Paid now" records a part payment.
- A payment recorded on a customer clears their oldest bills first. Remove a wrong payment on the customer's page and the bills go back to due.
- WhatsApp links cannot carry files. The app downloads the PDF and opens the chat; you attach the PDF and press send.
- There is no login, so anyone using the app can change prices and give discounts.

## Keyboard

| Key | Action |
|---|---|
| F2 | Search |
| Enter in search | Add the highlighted vegetable and jump to its quantity |
| Up / Down in search | Change the highlighted vegetable |
| Enter in price or quantity | Back to search |
| F9 | Complete sale |
| Alt+P | Print: an estimate if the cart has items, otherwise the last bill |
| Alt+N | New bill |
| Alt+C | Clear cart |

## Good to know

- Bills live only in this browser on this computer. Clearing browser data deletes them. Use Export backup in History regularly, and keep the file somewhere else. Import backup replaces everything.
- LocalStorage holds about 5 MB, which is several thousand bills. When it is full the app refuses the sale and says so, keeping the cart.
- For paper size, the app sets 80mm or A4 itself. In the print dialog, choose the matching printer and leave scaling at 100%.
