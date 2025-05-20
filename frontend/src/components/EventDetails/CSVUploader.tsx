// components/CSVUploader.jsx
import React, { useState } from 'react';
import Papa from 'papaparse';
import { Box, Button, Typography } from '@mui/material';
import axios from 'axios';

interface CSVUploaderProps {
  onData: (data: any[]) => void;
  onClose: () => void;
  eventId: number; // Add eventId as a prop
}

export default function CSVUploader({ onData, onClose, eventId }: CSVUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFileChange = (file: File) => {
    setSelectedFile(file);
  };

  const handleUpload = () => {
    if (!selectedFile) {
        alert('Please select a file before uploading.');
        return;
    }

    Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header: string) => header.trim(),
        complete: async function (results) {
            const parsedData = results.data;

        
            const dataWithEventId = parsedData.map((row: any) => ({
                ...row,
                event_id: eventId, 
            }));

            console.log('Parsed CSV data with event_id:', dataWithEventId);

            const isValid = dataWithEventId.every((row: any) =>
                row.name && row.vehicle_type && row.vehicle_class && row.event_id
            );

            if (!isValid) {
                alert('Invalid CSV format. Please ensure all required fields are present.');
                return;
            }

            try {
                const response = await fetch('http://localhost:8000/teams/bulk', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(dataWithEventId), // Send the modified data
                });

                alert('Teams successfully added!');
            } catch (error) {
                console.error('Error sending data:', error);
                alert('Failed to add teams. Please check the CSV format.');
            }
        },
        error: function (err) {
            console.error('Error parsing CSV:', err);
        },
    });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileChange(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileChange(file);
    }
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
        Upload CSV
      </Typography>
      <Box
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        sx={{
          border: dragging ? '2px dashed #1976d2' : '2px dashed #ccc',
          borderRadius: '8px',
          padding: '20px',
          textAlign: 'center',
          mb: 2,
          backgroundColor: dragging
            ? '#f0f8ff'
            : selectedFile
            ? '#e8f5e9' // Light green background when a file is selected
            : 'transparent',
        }}
      >
        {selectedFile ? (
          <Typography variant="body1" sx={{ mb: 1 }}>
            Selected File: {selectedFile.name}
          </Typography>
        ) : (
          <>
            <Typography variant="body1" sx={{ mb: 1 }}>
              Drag and drop your CSV file here
            </Typography>
            <Typography variant="body2" color="textSecondary">
              or
            </Typography>
          </>
        )}
        <Button
          variant="contained"
          component="label"
          sx={{ mt: 1 }}
        >
          Select File
          <input
            type="file"
            accept=".csv"
            hidden
            onChange={handleFileInputChange}
          />
        </Button>
      </Box>
      <Button
        variant="contained"
        color="primary"
        onClick={handleUpload}
        fullWidth
        sx={{ mb: 2 }}
      >
        Upload Data
      </Button>
      <Button
        variant="outlined"
        color="secondary"
        onClick={onClose}
        fullWidth
      >
        Close
      </Button>
    </Box>
  );
}
