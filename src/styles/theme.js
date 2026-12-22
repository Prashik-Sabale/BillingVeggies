import { createTheme } from '@mui/material/styles'

// Single source for colours: global.css reads them as --mui-palette-* variables.
export const theme = createTheme({
  cssVariables: true,
  palette: {
    primary: { main: '#1b7a3e', dark: '#14532d', light: '#e3f3dc', contrastText: '#fff' },
    secondary: { main: '#b9e769', dark: '#a5d850', contrastText: '#14321f' },
    error: { main: '#bf3a26' },
    warning: { main: '#9a6200' },
    success: { main: '#1b7a3e' },
    text: { primary: '#16291c', secondary: '#54675a' },
    background: { default: '#f1f6ee', paper: '#ffffff' },
    divider: '#dbe6d6',
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "'Anek Latin Variable', 'Segoe UI', system-ui, sans-serif",
    fontSize: 15,
    h1: { fontSize: '1.625rem', fontWeight: 650, lineHeight: 1.2 },
    h2: { fontSize: '1.1875rem', fontWeight: 650, lineHeight: 1.3 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    // Dialogs open instantly so the keyboard flow is never waiting on a fade.
    MuiDialog: { defaultProps: { transitionDuration: 0 } },
    MuiTableCell: {
      styleOverrides: { head: { fontWeight: 600, whiteSpace: 'nowrap' } },
    },
  },
})
