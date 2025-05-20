import { useState, useEffect } from 'react';

import { Typography, Box, Button } from '@mui/material';

import EnergyMonitorDeviceList from '../components/EnergyMonitor/EnergyMonitorDeviceList';
import { fetchRegisteredDevices as fetchDevicesFromAPI } from '../handlers/DeviceHandlers';
import AddDevicePopup from '../components/EnergyMonitor/AddDevicePopup';
import EnergyCSVUploader from '../components/EnergyMonitor/EnergyCSVUploader';
import { Event } from '../types/Types';
import { fetchOngoingEventByAPI } from '../handlers/EventHandlers';



export default function EnergyMonitor() {
    const [devices, setDevices] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [isAddDevicePopupOpen, setIsAddDevicePopupOpen] = useState(false);
    const [isCSVUploaderOpen, setIsCSVUploaderOpen] = useState(false);
    const [ongoingEvent, setOngoingEvent] = useState<Event>();
    const [isScanPopupOpen, setIsScanPopupOpen] = useState(false); // State for the scan popup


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

    const fetchOngoingEvent = async () => {
        try {
            const response = await fetchOngoingEventByAPI();
            setOngoingEvent(response);
        } catch (error) {
            console.error('Error fetching ongoing event:', error);
        }
    }

    useEffect(() => {
        fetchDevices();
        fetchOngoingEvent();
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

    const handleOpenScanPopup = () => {
        setIsScanPopupOpen(true);
    };

    const handleCloseScanPopup = () => {
        setIsScanPopupOpen(false);
    };

    return (
        <div>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Energy Monitor Device Manager
                </Typography>

                <Box>
                    <Button variant="contained" color="primary" onClick={handleOpenAddDevicePopup}>
                        Add Device
                    </Button>
      
                </Box>
            </Box>



            <EnergyMonitorDeviceList eventId={Number(ongoingEvent)} />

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
