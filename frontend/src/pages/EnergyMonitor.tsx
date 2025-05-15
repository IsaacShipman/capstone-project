import { useState, useEffect } from 'react';

import { Typography, Box, Button } from '@mui/material';

import EnergyMonitorDeviceList from '../components/EnergyMonitor/EnergyMonitorDeviceList'; 
import { fetchRegisteredDevices as fetchDevicesFromAPI } from '../handlers/DeviceHandlers'; 
import AddDevicePopup from '../components/EnergyMonitor/AddDevicePopup';
import EnergyCSVUploader from '../components/EnergyMonitor/EnergyCSVUploader';

export default function EnergyMonitor() {
    const [devices, setDevices] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [isAddDevicePopupOpen, setIsAddDevicePopupOpen] = useState(false);
    const [isCSVUploaderOpen, setIsCSVUploaderOpen] = useState(false);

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

    const handleOpenCSVUploader = () => {
        setIsCSVUploaderOpen(true);
    };

    const handleCloseCSVUploader = () => {
        setIsCSVUploaderOpen(false);
    };

    const handleCSVDataUploaded = (data: any[]) => {
        console.log('Uploaded CSV Data:', data);
        // Process the uploaded data as needed
    };

    return (
        <div>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Energy Monitor Device Manager
                </Typography>

                <Button
                variant="contained"
                color="primary"
                onClick={handleOpenCSVUploader}
                > Fake CSV Upload </Button>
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

            {isCSVUploaderOpen && (
                <EnergyCSVUploader
                    onData={handleCSVDataUploaded}
                    onClose={handleCloseCSVUploader}
                />
            )}
        </div>
    );
}
