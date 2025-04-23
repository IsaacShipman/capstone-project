import React, { useState } from 'react';
import { Button, Grid, Typography, Paper, Modal, Box } from '@mui/material';
import { DeviceList } from '../../EnergyMonitor/DeviceList';

interface MonitorListItemProps {
    team: {
        id: number;
        name: string;
        linkedDevice?: {
            id: number;
            name: string;
            status: 'connected' | 'disconnected';
        };
    };
    linkDevice: (deviceId: number) => void;
    unlinkDevice: () => void;
    fetchData: (deviceId: number) => void;
}

const MonitorListItem = ({ team, linkDevice, unlinkDevice, fetchData }: MonitorListItemProps) => {
    const [isLinked, setIsLinked] = useState(!!team.linkedDevice);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleLinkButtonClick = () => {
        if (isLinked) {
            unlinkDevice();
            setIsLinked(false);
        } else {
            setIsModalOpen(true); // Open the modal to select a device
        }
    };

    const handleDeviceSelect = (deviceId: number) => {
        linkDevice(deviceId); // Link the selected device
        setIsLinked(true);
        setIsModalOpen(false); // Close the modal
    };

    const handleFetchDataClick = () => {
        if (team.linkedDevice) {
            fetchData(team.linkedDevice.id);
        }
    };

    return (
        <>
            <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px' }}>
                <Grid container alignItems="center" spacing={2}>
                    <Grid item xs={8}>
                        <Typography variant="h6">{team.name}</Typography>
                        <Typography variant="body2">
                            Status:{' '}
                            <span className={team.linkedDevice?.status || 'disconnected'}>
                                {isLinked ? 'Device Linked' : 'No Device Linked'}
                            </span>
                        </Typography>
                    </Grid>
                    <Grid item xs={4} container spacing={1} justifyContent="flex-end">
                        {!isLinked ? (
                            <Grid item>
                                <Button
                                    variant="contained"
                                    color="success"
                                    onClick={handleLinkButtonClick}
                                >
                                    Establish Link
                                </Button>
                            </Grid>
                        ) : (
                            <>
                                <Grid item>
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        onClick={handleFetchDataClick}
                                    >
                                        Fetch Data
                                    </Button>
                                </Grid>
                                <Grid item>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        onClick={handleLinkButtonClick}
                                    >
                                        Unlink
                                    </Button>
                                </Grid>
                            </>
                        )}
                    </Grid>
                </Grid>
            </Paper>

            {/* Modal for selecting a device */}
            <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 400,
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 4,
                        borderRadius: 2,
                    }}
                >
                    <Typography variant="h6" gutterBottom>
                        Select a Device to Link
                    </Typography>
                    <DeviceList
                        onDeviceSelect={handleDeviceSelect} // Pass the handler for selecting a device
                    />
                </Box>
            </Modal>
        </>
    );
};

export default MonitorListItem;
