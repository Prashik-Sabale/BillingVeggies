import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Close from '@mui/icons-material/Close'
import Search from '@mui/icons-material/Search'

export function SearchBar({ value, onChange, label, inputRef, ...props }) {
  return (
    <TextField
      className="search"
      fullWidth
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      inputRef={inputRef}
      sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
      slotProps={{
        htmlInput: { 'aria-label': label, autoComplete: 'off' },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
          endAdornment: value && (
            <IconButton
              size="small"
              edge="end"
              aria-label="Clear search"
              onClick={() => onChange('')}
            >
              <Close fontSize="small" />
            </IconButton>
          ),
        },
      }}
      {...props}
    />
  )
}
