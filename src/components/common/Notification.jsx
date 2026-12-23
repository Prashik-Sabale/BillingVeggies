import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'

/** toast: { id, message, severity, actions: [{ label, run }] } or null */
export function Notification({ toast, onClose }) {
  if (!toast) return null
  const { id, message, severity = 'success', actions } = toast
  return (
    <Snackbar
      key={id}
      open
      className="no-print"
      autoHideDuration={severity === 'error' || actions ? 8000 : 4000}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      onClose={(_, reason) => reason !== 'clickaway' && onClose()}
    >
      <Alert
        severity={severity}
        variant="filled"
        onClose={onClose}
        action={
          actions &&
          actions.map(({ label, run }) => (
            <Button
              key={label}
              color="inherit"
              size="small"
              onClick={() => {
                onClose()
                run()
              }}
            >
              {label}
            </Button>
          ))
        }
      >
        {message}
      </Alert>
    </Snackbar>
  )
}
