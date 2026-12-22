const PRINTING_CLASS = 'printing-receipt'
const MM_PER_PX = 25.4 / 96

/**
 * Prints whatever is rendered in #print-root. Thermal paper is a continuous roll,
 * so its page height is measured from the receipt instead of being fixed.
 */
export function printReceipt(paper) {
  const root = document.getElementById('print-root')
  const height = Math.ceil(root.offsetHeight * MM_PER_PX) + 4
  const style = document.createElement('style')
  style.textContent =
    paper === 'a4'
      ? '@page { size: A4 portrait; margin: 14mm; }'
      : `@page { size: 80mm ${Math.max(height, 81)}mm; margin: 0; }`
  document.head.append(style)
  document.body.classList.add(PRINTING_CLASS)

  window.addEventListener(
    'afterprint',
    () => {
      style.remove()
      document.body.classList.remove(PRINTING_CLASS)
    },
    { once: true },
  )
  window.print()
}
