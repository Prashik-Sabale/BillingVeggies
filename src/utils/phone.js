const INVALID = 'Enter a 10-digit mobile number, or include the country code, like +971…'

/**
 * Accepts Indian mobiles with or without +91 / 0, and other countries when the
 * number starts with + or 00. digits is the form wa.me needs: country code, no plus.
 */
export function parsePhone(text) {
  const typed = String(text ?? '').trim()
  if (!typed) return { error: 'Enter a mobile number' }
  if (!/^\+?[\d\s().-]+$/.test(typed)) return { error: INVALID }

  let digits = typed.replace(/\D/g, '')
  let international = typed.startsWith('+')
  if (!international && digits.startsWith('00')) {
    international = true
    digits = digits.slice(2)
  }
  if (!international) {
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
    if (digits.length === 10) digits = `91${digits}`
    if (!digits.startsWith('91')) return { error: INVALID }
  }
  if (digits.startsWith('91')) {
    if (!/^91[6-9]\d{9}$/.test(digits)) return { error: INVALID }
    return { digits, display: `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`, error: '' }
  }
  if (!/^[1-9]\d{7,14}$/.test(digits)) return { error: INVALID }
  return { digits, display: `+${digits}`, error: '' }
}
