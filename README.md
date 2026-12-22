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

- Store name, address, phone: `src/data/storeInfo.js`
- Starting vegetables, units, categories: `src/data/vegetableData.js` (used only until products are first saved in the browser)
- Colours and type: `src/styles/theme.js`
- Calculations: `src/utils/billingCalculations.js`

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

- Bills live only in this browser on this computer. Clearing browser data deletes them, and there is no backup yet.
- LocalStorage holds about 5 MB, which is several thousand bills. When it is full the app refuses the sale and says so, keeping the cart.
- For paper size, the app sets 80mm or A4 itself. In the print dialog, choose the matching printer and leave scaling at 100%.
