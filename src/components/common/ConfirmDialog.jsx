import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'

/** request: { title, message, confirmLabel, onConfirm, destructive } or null */
export function ConfirmDialog({ request, onClose }) {
  if (!request) return null
  const { title, message, confirmLabel, onConfirm, destructive = true } = request
  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
    >
      <DialogTitle id="confirm-title">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="confirm-message">{message}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        {/* A stray Enter must not delete anything. */}
        <Button autoFocus={destructive} onClick={onClose}>
          Cancel
        </Button>
        <Button
          autoFocus={!destructive}
          variant="contained"
          color={destructive ? 'error' : 'primary'}
          onClick={() => {
            onClose()
            onConfirm()
          }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
