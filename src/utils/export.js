import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

export function exportProductsCsv(products) {
  const headers = ['Name', 'Barcode', 'Category', 'Price', 'Quantity', 'LowStockThreshold']
  const rows = products.map((product) => [
    product.name,
    product.barcode,
    product.category || 'General',
    product.price,
    product.quantity,
    product.lowStockThreshold ?? 5,
  ])
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\n')
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'products.csv')
}

export function exportProductsExcel(products) {
  const worksheet = XLSX.utils.json_to_sheet(
    products.map((product) => ({
      Name: product.name,
      Barcode: product.barcode,
      Category: product.category || 'General',
      Price: Number(product.price || 0),
      Quantity: Number(product.quantity || 0),
      LowStockThreshold: Number(product.lowStockThreshold ?? 5),
    })),
  )
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Products')
  XLSX.writeFile(workbook, 'products.xlsx')
}

export function exportProductsPdf(products) {
  const doc = new jsPDF()
  doc.setFontSize(16)
  doc.text('Products Report', 14, 18)
  let y = 28
  doc.setFontSize(10)
  products.forEach((product, index) => {
    const line = `${index + 1}. ${product.name} | ${product.category || 'General'} | ${product.quantity} units | $${Number(product.price).toFixed(2)}`
    doc.text(line, 14, y)
    y += 6
    if (y > 280) {
      doc.addPage()
      y = 20
    }
  })
  doc.save('products.pdf')
}

export function downloadBackupJson(snapshot) {
  const payload = JSON.stringify(snapshot, null, 2)
  downloadBlob(new Blob([payload], { type: 'application/json' }), 'inventory-backup.json')
}

export function exportOrdersReportExcel(orders, periodLabel = 'daily') {
  const worksheet = XLSX.utils.json_to_sheet(
    orders.map((order) => ({
      DateTime: new Date(order.createdAt).toLocaleString(),
      OrderID: order.id,
      CustomerName: order.customerName || 'Walk-in Customer',
      CustomerPhone: order.customerPhone || '',
      ItemsCount: Number(order.items?.length || 0),
      Subtotal: Number(order.subtotal || order.total || 0),
      Discount: Number(order.discount || 0),
      GST: Number(order.gstAmount || 0),
      FinalTotal: Number(order.finalTotal || order.total || 0),
    })),
  )

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'SalesReport')
  XLSX.writeFile(workbook, `sales-report-${periodLabel}.xlsx`)
}
