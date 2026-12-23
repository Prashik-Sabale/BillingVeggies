import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import FileDownload from '@mui/icons-material/FileDownloadOutlined'
import Print from '@mui/icons-material/Print'
import WhatsApp from '@mui/icons-material/WhatsApp'
import { PrintableReceipt } from './PrintableReceipt.jsx'

export function ReceiptDialog({
  bill,
  accountDue,
  paper,
  onPaper,
  onPrint,
  onDownload,
  onShare,
  onSettle,
  settleLabel,
  onClose,
}) {
  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth={paper === 'a4' ? 'md' : 'sm'}
      fullWidth
      aria-labelledby="receipt-title"
    >
      <DialogTitle
        id="receipt-title"
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
      >
        {bill.billNumber ?? 'Estimate (not saved)'}
        <ToggleButtonGroup
          exclusive
          size="small"
          color="primary"
          value={paper}
          onChange={(_, next) => next && onPaper(next)}
          aria-label="Paper size"
        >
          <ToggleButton value="thermal">80mm</ToggleButton>
          <ToggleButton value="a4">A4</ToggleButton>
        </ToggleButtonGroup>
      </DialogTitle>
      <DialogContent>
        <div className="receipt-preview">
          <PrintableReceipt bill={bill} accountDue={accountDue} paper={paper} />
        </div>
      </DialogContent>
      <DialogActions disableSpacing sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
        {bill.billNumber && bill.balance > 0 && (
          <Button onClick={() => onSettle(bill)} sx={{ mr: 'auto' }}>
            {settleLabel}
          </Button>
        )}
        <Button onClick={onClose}>Close</Button>
        {bill.billNumber && (
          <>
            <Button
              variant="outlined"
              startIcon={<FileDownload />}
              onClick={() => onDownload(bill)}
            >
              Download PDF
            </Button>
            <Button
              variant="outlined"
              startIcon={<WhatsApp />}
              onClick={() => onShare(bill)}
            >
              Send via WhatsApp
            </Button>
          </>
        )}
        <Button
          autoFocus
          variant="contained"
          startIcon={<Print />}
          onClick={() => onPrint(bill)}
        >
          Print
        </Button>
      </DialogActions>
    </Dialog>
  )
}
