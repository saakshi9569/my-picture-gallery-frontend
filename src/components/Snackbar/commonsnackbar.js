// components/CommonSnackbar.js
import React, { useContext } from 'react';
import { Snackbar, Alert } from '@mui/material';
import { SnackbarContext } from '../../context/SnackbarProvider';

const CommonSnackbar = () => {
  const { open, message, severity, handleClose } = useContext(SnackbarContext);

  return (
    <Snackbar
      open={open}
      autoHideDuration={3000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert severity={severity} onClose={handleClose} variant="filled" sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default CommonSnackbar;
