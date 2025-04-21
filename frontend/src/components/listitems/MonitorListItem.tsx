import React, { useState } from 'react';
import { Button, Grid, Typography, Paper } from '@mui/material';

interface MonitorListItemProps {
    device: {
        id: number;
        name: string;
        status: "connected" | "disconnected";
    };
    linkDevice: (deviceId: number) => void;
    unlinkDevice: (deviceId: number) => void;
    fetchData: (deviceId: number) => void; // New prop for fetching data
}

const MonitorListItem = ({ device, linkDevice, unlinkDevice, fetchData }: MonitorListItemProps) => {
    const [isLinked, setIsLinked] = useState(device.status === "connected"); // Initialize based on device status

    const handleLinkButtonClick = () => {
        if (isLinked) {
            unlinkDevice(device.id);
        } else {
            linkDevice(device.id);
        }
        setIsLinked(!isLinked); // Toggle the linked state
    };

    const handleFetchDataClick = () => {
        fetchData(device.id); // Trigger fetch data action
    };

    return (
        <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px' }}>
            <Grid container alignItems="center" spacing={2}>
                <Grid item xs={8}>
                    <Typography variant="h6">{device.name}</Typography>
                    <Typography variant="body2">
                        Status: <span className={device.status}>{isLinked ? "connected" : "disconnected"}</span>
                    </Typography>
                </Grid>
                <Grid item xs={4} container spacing={1} justifyContent="flex-end">
                    <Grid item>
                        <Button
                            variant="contained"
                            color={isLinked ? "error" : "success"}
                            onClick={handleLinkButtonClick}
                        >
                            {isLinked ? "Unlink" : "Link"}
                        </Button>
                    </Grid>
                    <Grid item>
                        <Button
                            variant="outlined"
                            color="primary"
                            onClick={handleFetchDataClick}
                        >
                            Fetch Data
                        </Button>
                    </Grid>
                </Grid>
            </Grid>
        </Paper>
    );
};

export default MonitorListItem;
