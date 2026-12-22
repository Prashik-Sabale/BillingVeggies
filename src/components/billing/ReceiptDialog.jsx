import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Print from '@mui/icons-material/Print'
import { PrintableReceipt } from './PrintableReceipt.jsx'

export function ReceiptDialog({ bill, paper, onPaper, onPrint, onMarkPaid, onClose }) {
  if (!bill) return null
  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth={paper === 'a4' ? 'md' : 'xs'}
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
          <PrintableReceipt bill={bill} paper={paper} />
        </div>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        {bill.billNumber && bill.balance > 0 && (
          <Button onClick={() => onMarkPaid(bill)} sx={{ mr: 'auto' }}>
            Mark as paid
          </Button>
        )}
        <Button onClick={onClose}>Close</Button>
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
