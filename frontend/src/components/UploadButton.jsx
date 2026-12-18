import { useRef, useState } from 'react';

import Button from '@mui/material/Button';

import SnackbarMessage from './SnackbarMessage';

const UploadButton = ({ onUploadSuccess }) => {
  const fileInputRef = useRef(null);
  const [snack, setSnack] = useState({ open: false, message: '' });

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      const fileName = file.name.toLowerCase();
      const isCsv = fileName.endsWith('.csv') || file.type === 'text/csv';

      if (!isCsv) {
        setSnack({ open: true, message: 'Please upload a valid CSV file.', color: '#0d21bfff' });
        event.target.value = '';
        return;
      }

      const name = fileName.replace(/\.csv$/i, '');
      if (!isValidDate(name)) {
        setSnack({ open: true, message: 'Please upload file with valid date format dd.mm.yyyy.', color: '#adb4eeff' });
        event.target.value = '';
        return;
      }

      console.log('CSV File:', file);

      const formData = new FormData();
      formData.append('file', file);

      const controller = new AbortController();
      let timeoutId;
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = window.setTimeout(() => {
          controller.abort();
          reject(new Error('Upload timed out'));
        }, 5000);
      });

      Promise.race([
        fetch('http://localhost:8080/api/imdb-ratings/upload', {
          method: 'POST',
          body: formData,
          signal: controller.signal
        }),
        timeoutPromise
      ]).then((res) => {
        if (res.status === 409) throw new Error('Duplicate file upload.');
        if (!res.ok) throw new Error('Upload failed');
        return res.text();
      }).then((data) => {
        window.clearTimeout(timeoutId);
        setSnack({ open: true, message: 'Upload successful! ' + data, color: '#44bd32' });
        onUploadSuccess && onUploadSuccess();
      }).catch((err) => {
        window.clearTimeout(timeoutId);
        const message = err.message === 'Duplicate file upload.'
          ? err.message
          : 'Upload failed.';
        setSnack({ open: true, message, color: '#e74c3c' });
      });
    }
  };

  function isValidDate(dateString) {
    const regex = /^(0[1-9]|[12][0-9]|3[01])\.(0[1-9]|1[0-2])\.(19|20)\d\d$/;
    if (!regex.test(dateString)) {
      return false;
    }

    const [day, month, year] = dateString.split('.').map(Number);

    const date = new Date(year, month - 1, day);

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-evenly',
      }}
    >
      <Button variant="contained" onClick={onButtonClick}>
        Upload
      </Button>
      <input
        type="file"
        ref={fileInputRef}
        accept=".csv"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        data-testid="file-input"
      />
      <SnackbarMessage
        open={snack.open}
        message={snack.message}
        onClose={() => { setSnack({ ...snack, open: false }); }}
        backgroundColor={snack.color}
        data-testid="snackbar"
      />
    </div>
  );
};

export default UploadButton;
