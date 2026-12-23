export function downloadFile(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // The browser may still be reading the file when click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
