import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { PrintableReceipt } from '../components/billing/PrintableReceipt.jsx'
import { pageCuts } from './pageCuts.js'

const MARGIN = 14
const WIDTH = 210 - 2 * MARGIN // mm, the same as .receipt--a4
const HEIGHT = 297 - 2 * MARGIN
const SCALE = 2.5

export const pdfName = (bill) => `${bill.billNumber}.pdf`

/**
 * Turns the printed A4 invoice into a PDF Blob. It is captured as a picture, so ₹ and
 * names in any script look exactly as they do on screen. The libraries are large and
 * load only when first needed.
 */
export async function createInvoicePdf(bill, accountDue) {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro'),
    document.fonts.ready,
  ])
  const host = document.createElement('div')
  // The capture library measures equal-width digits but draws normal ones, leaving gaps.
  host.style.cssText = `position:fixed;top:0;left:-10000px;width:${WIDTH}mm;font-variant-numeric:normal`
  document.body.append(host)
  const root = createRoot(host)
  try {
    flushSync(() =>
      root.render(createElement(PrintableReceipt, { bill, accountDue, paper: 'a4' })),
    )
    const top = host.getBoundingClientRect().top
    const breaks = [...host.querySelectorAll('tbody tr, .receipt__summary, footer')].map(
      (el) => el.getBoundingClientRect().top - top,
    )
    const { offsetWidth, offsetHeight } = host
    const canvas = await html2canvas(host, {
      scale: SCALE,
      backgroundColor: '#ffffff',
      logging: false,
    })

    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
    const mmPerPx = WIDTH / offsetWidth
    const cuts = pageCuts(breaks, offsetHeight, HEIGHT / mmPerPx)
    for (let i = 0; i < cuts.length - 1; i++) {
      const height = cuts[i + 1] - cuts[i]
      const slice = document.createElement('canvas')
      slice.width = canvas.width
      slice.height = Math.round(height * SCALE)
      const context = slice.getContext('2d')
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, slice.width, slice.height)
      context.drawImage(canvas, 0, -Math.round(cuts[i] * SCALE))
      if (i > 0) pdf.addPage()
      pdf.addImage(
        slice.toDataURL('image/jpeg', 0.92),
        'JPEG', MARGIN, MARGIN, WIDTH, height * mmPerPx,
      )
    }
    return pdf.output('blob')
  } finally {
    root.unmount()
    host.remove()
  }
}
