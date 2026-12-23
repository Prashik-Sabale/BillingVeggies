import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import WhatsApp from '@mui/icons-material/WhatsApp'
import { downloadFile } from '../../utils/download.js'
import { createInvoicePdf, pdfName } from '../../utils/invoicePdf.js'
import { parsePhone } from '../../utils/phone.js'
import { invoiceMessage, whatsappUrl } from '../../utils/whatsapp.js'

/**
 * WhatsApp links cannot carry a file, so this downloads the PDF, opens the chat and
 * asks the shopkeeper to attach it. It cannot know whether anything was sent.
 */
export function WhatsAppDialog({ bill, accountDue, savedMobile, onClose }) {
  const [mobile, setMobile] = useState(savedMobile ?? '')
  const [message, setMessage] = useState(() => invoiceMessage(bill, accountDue))
  const [pdf, setPdf] = useState(null)
  const [failed, setFailed] = useState(false)
  const [opened, setOpened] = useState(false)

  // Made in advance: browsers block new tabs that open long after the click.
  useEffect(() => {
    let active = true
    createInvoicePdf(bill, accountDue).then(
      (blob) => active && setPdf(blob),
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
  }, [bill, accountDue])

  const phone = parsePhone(mobile)
  const fileName = pdfName(bill)
  const ready = !phone.error && (pdf || failed)
  const helper = phone.error || `Opens a chat with ${phone.display}`

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="whatsapp-title">
      <DialogTitle id="whatsapp-title">Send {bill.billNumber} via WhatsApp</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            autoFocus={Boolean(phone.error)}
            type="tel"
            label="WhatsApp number"
            value={mobile}
            onChange={(event) => setMobile(event.target.value)}
            error={mobile !== '' && Boolean(phone.error)}
            helperText={helper}
            slotProps={{ htmlInput: { maxLength: 20, autoComplete: 'off' } }}
          />
          <TextField
            multiline
            maxRows={9}
            label="Message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          {failed ? (
            <Alert severity="warning">
              The PDF could not be made. You can still send the message, or use Print and
              save as PDF.
            </Alert>
          ) : opened ? (
            <Alert severity="info">
              Not sent yet. In WhatsApp, attach <b>{fileName}</b> from your downloads and
              press send.
            </Alert>
          ) : (
            <Alert severity="info">
              This downloads <b>{fileName}</b> and opens WhatsApp with the message ready.
              You then attach the PDF and press send.
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>Close</Button>
        <Button
          variant="contained"
          startIcon={<WhatsApp />}
          disabled={!ready}
          href={ready ? whatsappUrl(phone.digits, message) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            if (pdf) downloadFile(pdf, fileName)
            setOpened(true)
          }}
        >
          {!pdf && !failed ? 'Preparing PDF…' : opened ? 'Open WhatsApp again' : 'Open WhatsApp'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
