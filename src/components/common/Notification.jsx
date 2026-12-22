import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'

/** toast: { id, message, severity, actionLabel, onAction } or null */
export function Notification({ toast, onClose }) {
  if (!toast) return null
  const { id, message, severity = 'success', actionLabel, onAction } = toast
  return (
    <Snackbar
      key={id}
      open
      className="no-print"
      autoHideDuration={severity === 'error' ? 8000 : 4000}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      onClose={(_, reason) => reason !== 'clickaway' && onClose()}
    >
      <Alert
        severity={severity}
        variant="filled"
        onClose={onClose}
        action={
          actionLabel && (
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                onClose()
                onAction()
              }}
            >
              {actionLabel}
            </Button>
          )
        }
      >
        {message}
      </Alert>
    </Snackbar>
  )
}
