import React, { useState } from 'react';
import Papa from 'papaparse';
import { Box, Button, Typography } from '@mui/material';

interface EnergyCSVUploaderProps {
  onData: (data: any[]) => void;
  onClose: () => void;
}

export default function EnergyCSVUploader({ onData, onClose }: EnergyCSVUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (!selectedFile) {
      alert('Please select a file before uploading.');
      return;
    }

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data;
        console.log('Parsed CSV data:', parsedData);
        onData(parsedData);

        // TODO = HIT /upload endpoint 
      
        onClose();
      },
      error: (error) => {
        console.error('Error parsing CSV:', error);
        alert('Failed to parse CSV file.');
      },
    });
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '400px',
        backgroundColor: 'white',
        boxShadow: 24,
        p: 4,
        borderRadius: '8px',
      }}
    >
      <Typography variant="h6" sx={{ mb: 2 }}>
        Upload CSV for Energy Monitor
      </Typography>
      <input type="file" accept=".csv" onChange={handleFileChange} />
      <Button
        variant="contained"
        color="primary"
        onClick={handleUpload}
        fullWidth
        sx={{ mt: 2 }}
      >
        Upload
      </Button>
      <Button
        variant="outlined"
        color="secondary"
        onClick={onClose}
        fullWidth
        sx={{ mt: 1 }}
      >
        Cancel
      </Button>
    </Box>
  );
}