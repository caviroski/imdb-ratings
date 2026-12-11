import Snackbar from '@mui/material/Snackbar';
import SnackbarContent from '@mui/material/SnackbarContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

const severityColors = {
  error: '#e74c3c',
  warning: '#f1c40f',
  info: '#143ceeff',
  success: '#44bd32'
};

export default function SnackbarMessage({
  open,
  message,
  onClose,
  backgroundColor,
  duration = 3000,
  severity = 'info',
  ...props
}) {
  return (
    <Snackbar
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      open={open}
      onClose={onClose}
      autoHideDuration={duration}
      key="top-center"
      className={`MuiSnackbar-${severity}`}
      {...props}
    >
      <SnackbarContent
        message={message}
        action={
          onClose ? (
            <IconButton
              size="small"
              aria-label="Close"
              color="inherit"
              onClick={onClose}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          ) : null
        }
        sx={{
          backgroundColor: backgroundColor || severityColors[severity] || severityColors.info,
          fontWeight: '500'
        }}
      />
    </Snackbar>
  );
}
