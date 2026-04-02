# Inventory App

Professional mobile-first Inventory Management and Billing web app built with React + Vite.

## Live Capabilities

- Dashboard with KPI cards and weekly sales trend graph
- Add product with:
  - Name, barcode, category, price, quantity, low-stock threshold
  - Image upload
  - Camera capture
  - Auto image generation from product name if no image is provided
- Product management page:
  - Responsive cards (2 cols mobile, 3 md, 4 lg)
  - Search by product name
  - Filters: low stock, high stock, low price, high price, category
  - Stock badge states: In Stock / Low Stock / Out of Stock
  - Update and remove with popup dialogs
- Scanner workflow:
  - Camera barcode/QR scan
  - Manual barcode input fallback
  - Auto add scanned product to cart
  - Last added product panel + recent scanned list
  - Quantity controls synced with stock availability
- Cart and billing:
  - Customer name + optional WhatsApp number
  - Quantity +/- controls per cart item
  - Discount + GST + final amount calculation
  - Checkout confirmation
  - Invoice preview modal
  - Send WhatsApp option and done flow
- Orders history:
  - Saved order list with customer details and totals
  - Daily/Weekly/Monthly/Yearly report filtering
  - Report export as PDF and Excel
- Invoice and reporting:
  - Styled invoice PDF format
  - Sales report PDF format
  - Product list export to Excel/PDF

## Tech Stack

- React + Vite (JavaScript)
- Tailwind CSS
- React Router DOM
- Context API + Reducers
- Framer Motion
- html5-qrcode
- jsPDF
- xlsx
- localStorage

## Project Structure

```txt
src/
  components/
    layout/
    scanner/
    ui/
  constants/
  context/
  reducers/
  screens/
  utils/
```

## Setup and Run

1. Install dependencies

```bash
npm install
```

2. Start development server

```bash
npm run dev
```

3. Open the app in browser

- Usually: `http://localhost:5173`

4. Build production

```bash
npm run build
```

5. Preview production build

```bash
npm run preview
```

## Scripts

- `npm run dev` -> start Vite dev server
- `npm run build` -> production build
- `npm run preview` -> preview production build locally
- `npm run lint` -> run ESLint checks

## Usage Flow

1. Add products from **Add Product** screen
2. Verify/manage inventory in **Products** screen
3. Scan products in **Scan** screen and auto-add to cart
4. Complete billing in **Cart** with discount/GST
5. Preview invoice, optionally send to WhatsApp, and finish
6. Review all orders in **Orders** and export reports

## Important Notes

- Customer name is required for checkout.
- WhatsApp number is optional.
- If WhatsApp number is provided, invoice sending flow can be triggered from invoice preview.
- Camera scanning works best on `localhost` or secure `https` origins.
