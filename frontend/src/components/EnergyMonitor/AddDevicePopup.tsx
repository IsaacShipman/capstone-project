import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Typography, Snackbar, Alert } from '@mui/material';

interface AddDevicePopupProps {
    open: boolean;
    onClose: () => void;
    onDeviceAdded: () => void;
}

export default function AddDevicePopup({ open, onClose, onDeviceAdded }: AddDevicePopupProps) {
    const [ip, setIp] = useState('');
    const [macAddress, setMacAddress] = useState('');
    const [hostname, setHostname] = useState('');
    const [assignedTeam, setAssignedTeam] = useState('');

    const [ipError, setIpError] = useState(false);
    const [macAddressError, setMacAddressError] = useState(false);

    const [notificationOpen, setNotificationOpen] = useState(false); // State for Snackbar

    const handleAddDevice = async () => {
        // Reset error states
        setIpError(false);
        setMacAddressError(false);

        // Validate required fields
        let hasError = false;
        if (!ip.trim()) {
            setIpError(true);
            hasError = true;
        }
        if (!macAddress.trim()) {
            setMacAddressError(true);
            hasError = true;
        }

        if (hasError) {
            return; // Stop submission if there are validation errors
        }

        const deviceData = {
            ip,
            mac_address: macAddress,
            hostname,
        };

        try {
            const response = await fetch('/devices/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(deviceData),
            });

            if (response.ok) {
                onDeviceAdded();
                onClose();
                setNotificationOpen(true); // Show success notification
            } else {
                console.error('Failed to register device');
            }
        } catch (error) {
            console.error('Error registering device:', error);
        }
    };

    const handleNotificationClose = () => {
        setNotificationOpen(false); // Close the Snackbar
    };

    return (
        <>
            <Dialog open={open} onClose={onClose}>
                <DialogTitle>Add Device</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                        Fields marked with <span style={{ color: 'red' }}>*</span> are required.
                    </Typography>
                    <TextField
                        label="IP Address *"
                        fullWidth
                        margin="normal"
                        value={ip}
                        onChange={(e) => setIp(e.target.value)}
                        error={ipError}
                        helperText={ipError ? 'IP Address is required' : ''}
                    />
                    <TextField
                        label="MAC Address *"
                        fullWidth
                        margin="normal"
                        value={macAddress}
                        onChange={(e) => setMacAddress(e.target.value)}
                        error={macAddressError}
                        helperText={macAddressError ? 'MAC Address is required' : ''}
                    />
                    <TextField
                        label="Hostname (Optional)"
                        fullWidth
                        margin="normal"
                        value={hostname}
                        onChange={(e) => setHostname(e.target.value)}
                    />
            
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} color="secondary">
                        Cancel
                    </Button>
                    <Button onClick={handleAddDevice} color="primary">
                        Add Device
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar for success notification */}
            <Snackbar
                open={notificationOpen}
                autoHideDuration={3000}
                onClose={handleNotificationClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={handleNotificationClose} severity="success" sx={{ width: '100%' }}>
                    Device registered successfully!
                </Alert>
            </Snackbar>
        </>
    );
}