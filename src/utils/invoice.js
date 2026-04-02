import { jsPDF } from 'jspdf'

function currency(value) {
  return `$${Number(value || 0).toFixed(2)}`
}

function buildInvoiceDoc(order) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const createdAt = new Date(order.createdAt).toLocaleString()

  doc.setFillColor(20, 63, 84)
  doc.rect(0, 0, pageWidth, 14, 'F')
  doc.rect(0, 285, pageWidth, 12, 'F')

  doc.setFont('times', 'bold')
  doc.setFontSize(28)
  doc.text('INVOICE', 20, 38)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('Inventory Pro', 20, 50)
  doc.text('Business Address Line', 20, 55)
  doc.text('India', 20, 60)

  doc.setFont('helvetica', 'bold')
  doc.text('INVOICE TO:', 90, 50)
  doc.setFont('helvetica', 'normal')
  doc.text(order.customerName || 'Walk-in Customer', 90, 55)
  doc.text(order.customerPhone || 'Phone Not Provided', 90, 60)

  doc.setFont('helvetica', 'bold')
  doc.text('Invoice Number', 155, 50)
  doc.text(`#${order.id.slice(0, 8)}`, 155, 55)
  doc.text('Invoice Date', 155, 62)
  doc.setFont('helvetica', 'normal')
  doc.text(createdAt, 155, 67)

  const startY = 80
  doc.setFillColor(20, 63, 84)
  doc.rect(14, startY, 182, 8, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.text('DESCRIPTION', 16, startY + 5.5)
  doc.text('QTY', 125, startY + 5.5)
  doc.text('UNIT PRICE', 142, startY + 5.5)
  doc.text('TOTAL', 176, startY + 5.5)

  doc.setTextColor(20, 23, 28)
  let rowY = startY + 8
  order.items.forEach((item) => {
    doc.setFillColor(240, 241, 243)
    doc.rect(14, rowY, 182, 8, 'F')
    doc.setFont('helvetica', 'normal')
    doc.text(item.name, 16, rowY + 5.5)
    doc.text(String(item.quantity), 125, rowY + 5.5)
    doc.text(currency(item.price), 142, rowY + 5.5)
    doc.text(currency(item.quantity * item.price), 176, rowY + 5.5)
    rowY += 8
  })

  const subtotal = Number(order.subtotal || order.total || 0)
  const discount = Number(order.discount || 0)
  const gstAmount = Number(order.gstAmount || 0)
  const finalTotal = Number(order.finalTotal || order.total || 0)
  const summaryY = Math.max(rowY + 12, 190)

  doc.setFont('helvetica', 'bold')
  doc.text('SUBTOTAL', 145, summaryY)
  doc.text(currency(subtotal), 176, summaryY)
  doc.text('DISCOUNT', 145, summaryY + 8)
  doc.text(currency(discount), 176, summaryY + 8)
  doc.text('GST', 145, summaryY + 16)
  doc.text(currency(gstAmount), 176, summaryY + 16)
  doc.text('BALANCE DUE', 145, summaryY + 28)
  doc.text(currency(finalTotal), 176, summaryY + 28)

  doc.setFont('helvetica', 'normal')
  doc.text('NOTES: Thanks for purchasing with us.', 20, summaryY + 42)
  doc.text('TERMS: Goods once sold cannot be returned without invoice.', 20, summaryY + 52)

  return doc
}

function buildInvoiceMessage(order) {
  return [
    'Thanks for purchasing with Inventory Pro.',
    `Invoice ID: ${order.id}`,
    `Date: ${new Date(order.createdAt).toLocaleString()}`,
    `Customer: ${order.customerName || 'Walk-in Customer'}`,
    ...order.items.map(
      (item) => `- ${item.name} x ${item.quantity} = ${currency(item.quantity * item.price)}`,
    ),
    `Final Total: ${currency(order.finalTotal || order.total)}`,
    'Please find your invoice PDF attached.',
  ].join('\n')
}

export function downloadInvoicePdf(order) {
  const doc = buildInvoiceDoc(order)
  doc.save(`invoice-${order.id}.pdf`)
}

export function createInvoicePreviewUrl(order) {
  const doc = buildInvoiceDoc(order)
  const blob = doc.output('blob')
  return URL.createObjectURL(blob)
}

export function createWhatsAppInvoiceMessage(order) {
  return encodeURIComponent(buildInvoiceMessage(order))
}

export async function shareInvoicePdf(order) {
  try {
    const doc = buildInvoiceDoc(order)
    const blob = doc.output('blob')
    const file = new File([blob], `invoice-${order.id}.pdf`, { type: 'application/pdf' })
    const text = buildInvoiceMessage(order)

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: `Invoice ${order.id.slice(0, 8)}`,
        text,
        files: [file],
      })
      return { success: true }
    }

    return { success: false }
  } catch {
    return { success: false }
  }
}

export function downloadSalesReportPdf(orders, periodLabel = 'daily') {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const createdAt = new Date().toLocaleString()

  doc.setFillColor(20, 63, 84)
  doc.rect(0, 0, pageWidth, 14, 'F')
  doc.rect(0, 285, pageWidth, 12, 'F')

  doc.setFont('times', 'bold')
  doc.setFontSize(24)
  doc.text('SALES REPORT', 20, 34)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('Inventory Pro', 20, 43)
  doc.text(`Report Type: ${periodLabel.toUpperCase()}`, 20, 49)
  doc.text(`Generated At: ${createdAt}`, 20, 55)

  const startY = 66
  doc.setFillColor(20, 63, 84)
  doc.rect(14, startY, 182, 8, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.text('DATE', 16, startY + 5.5)
  doc.text('ORDER ID', 44, startY + 5.5)
  doc.text('CUSTOMER', 84, startY + 5.5)
  doc.text('ITEMS', 142, startY + 5.5)
  doc.text('TOTAL', 172, startY + 5.5)

  doc.setTextColor(20, 23, 28)
  let y = startY + 8
  let total = 0
  orders.forEach((order) => {
    doc.setFillColor(240, 241, 243)
    doc.rect(14, y, 182, 8, 'F')
    doc.text(new Date(order.createdAt).toLocaleDateString(), 16, y + 5.5)
    doc.text(String(order.id).slice(0, 8), 44, y + 5.5)
    doc.text(String(order.customerName || 'Walk-in').slice(0, 24), 84, y + 5.5)
    doc.text(String(order.items?.length || 0), 144, y + 5.5)
    doc.text(currency(order.finalTotal || order.total), 172, y + 5.5)
    y += 8
    total += Number(order.finalTotal || order.total || 0)

    if (y > 270) {
      doc.addPage()
      y = 20
    }
  })

  y += 10
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text(`TOTAL SALES: ${currency(total)}`, 14, y)
  doc.setFont('helvetica', 'normal')
  doc.text('Thank you for using Inventory Pro reporting.', 14, y + 8)
  doc.save(`sales-report-${periodLabel}.pdf`)
}
