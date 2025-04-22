import React, { useEffect, useState } from "react";
import { Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";

interface DeviceManagerPopupProps {
    onClose: () => void;
}

const DeviceManagerPopup: React.FC<DeviceManagerPopupProps> = ({ onClose }) => {
    const [devices, setDevices] = useState<{ name: string; status: string; details: string }[]>([]);
    const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
    const [newDeviceName, setNewDeviceName] = useState("");
    const [newDeviceDetails, setNewDeviceDetails] = useState("");

    useEffect(() => {
        // Simulate fetching Raspberry Pi devices from the local network
        const fetchDevices = async () => {
            // Replace this with actual API call or network discovery logic
            const mockDevices = [
                { name: "FAKE DATA FOR NOW", status: "Connected", details: "192.168.1.2" },
                { name: "Raspberry Pi 2", status: "Connected", details: "192.168.1.3" },
                { name: "Raspberry Pi 3", status: "Connected", details: "192.168.1.4" },
            ];
            setDevices(mockDevices);
        };

        fetchDevices();
    }, []);

    const handleAddDevice = () => {
        if (newDeviceName && newDeviceDetails) {
            setDevices([...devices, { name: newDeviceName, status: "Disconnected", details: newDeviceDetails }]);
            setNewDeviceName("");
            setNewDeviceDetails("");
            setIsAddDeviceOpen(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-1/2">
                <h2 className="text-2xl font-bold mb-4">Connected Raspberry Pi Devices</h2>
                <ul className="space-y-2">
                    {devices.map((device, index) => (
                        <li key={index} className="p-2 bg-gray-100 rounded-lg flex justify-between">
                            <span>{device.name}</span>
                            <span>{device.status}</span>
                            <span className="text-gray-500">{device.details}</span>
                        </li>
                    ))}
                </ul>
                <div className="mt-4 flex justify-between">
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={() => setIsAddDeviceOpen(true)}
                    >
                        Add Device
                    </Button>
                    <Button
                        variant="contained"
                        color="secondary"
                        onClick={onClose}
                    >
                        Close
                    </Button>
                </div>
            </div>

            <Dialog open={isAddDeviceOpen} onClose={() => setIsAddDeviceOpen(false)}>
                <DialogTitle>Add New Device</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Device Name"
                        fullWidth
                        value={newDeviceName}
                        onChange={(e) => setNewDeviceName(e.target.value)}
                    />
                    <TextField
                        margin="dense"
                        label="Device Details (MAC/IP)"
                        fullWidth
                        value={newDeviceDetails}
                        onChange={(e) => setNewDeviceDetails(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsAddDeviceOpen(false)} color="secondary">
                        Cancel
                    </Button>
                    <Button onClick={handleAddDevice} color="primary">
                        Add
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default DeviceManagerPopup;
