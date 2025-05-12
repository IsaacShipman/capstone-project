import { useState, useEffect } from 'react';

import { Typography, Box, Button } from '@mui/material';

import EnergyMonitorDeviceList from '../components/EnergyMonitor/EnergyMonitorDeviceList'; // Correct import
import { fetchRegisteredDevices as fetchDevicesFromAPI } from '../handlers/DeviceHandlers'; // Rename the import to avoid conflict
import AddDevicePopup from '../components/EnergyMonitor/AddDevicePopup';

export default function EnergyMonitor() {
    const [devices, setDevices] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [isAddDevicePopupOpen, setIsAddDevicePopupOpen] = useState(false);

    const fetchDevices = async () => {
        setLoading(true);
        try {
            const response = await fetchDevicesFromAPI(); 
            setDevices(response);
        } catch (error) {
            console.error('Error fetching registered devices:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDevices(); 
    }, []);

    const handleOpenAddDevicePopup = () => {
        setIsAddDevicePopupOpen(true);
    };

    const handleCloseAddDevicePopup = () => {
        setIsAddDevicePopupOpen(false);
    };

    const handleDeviceAdded = () => {
        fetchDevices(); // Refresh the device list after adding a new device
    };

    return (
        <div>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Energy Monitor Device Manager
                </Typography>
                <Button variant="contained" color="primary" onClick={handleOpenAddDevicePopup}>
                    Add Device
                </Button>
            </Box>
    


            <EnergyMonitorDeviceList /> 

            <AddDevicePopup 
                open={isAddDevicePopupOpen}
                onClose={handleCloseAddDevicePopup}
                onDeviceAdded={handleDeviceAdded}
            />
        </div>
    );
}
