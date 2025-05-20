import { useState, useEffect } from 'react';
import { ListItemButton, ListItemText, ListItemAvatar, Avatar, Box, Button, Stack } from '@mui/material';
import AssignTeamPopup from '../../EnergyMonitor/AssignTeamPopup';
import { assignDeviceToTeam } from '../../../handlers/DeviceHandlers';

interface MonitorListItemProps {
    eventId: number;
    device: any;
    onDeviceUnlink: (deviceId: number) => void;
    onTeamAssign: (deviceId: number, teamId: string) => void;
}

export default function MonitorListItem({ device, onDeviceUnlink, onTeamAssign, eventId }: MonitorListItemProps) {
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [teamName, setTeamName] = useState<string | null>(null);


    if (!device) {
        return null;
    }

    const now = Date.now() / 1000; // Current time in seconds
    const isActive = now - device.last_seen <= 120; // Check if last_seen is within 2 minutes

    const handleTeamAssign = async (teamId: string) => {
        try {
            const response = await assignDeviceToTeam(device.id, teamId);

            if (response?.status === 'success') {
                console.log(`Team ${teamId} successfully assigned to device ${device.name}`);
                onTeamAssign(device.id, teamId); // Update the parent state
            } else {
                console.error('Failed to assign team to device');
            }
        } catch (error) {
            console.error('Error assigning team to device:', error);
        } finally {
            setIsPopupOpen(false); // Close the popup
        }
    };

    const onUnlinkDevice = async () => {
        try {
            const response = await fetch(`http://localhost:8000/devices/unlink/${device.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Failed to unlink device');
            }
            const data = await response.json();
            console.log('Device unlinked successfully:', data);

            // Call the callback to update the parent state
            onDeviceUnlink(device.id);
        } catch (error) {
            console.error('Error unlinking device:', error);
        }
    };

    return (
        <>
            <ListItemButton
                className="shadow-md"
                sx={{
                    borderLeft: "6px solid #39a6f2",
                    p: 2,
                    mb: 2,
                    borderRadius: 2,
                    backgroundColor: '#ffffff',
                    '&:hover': { backgroundColor: '#f8f8f8' },
                }}
            >
                <ListItemAvatar>
                    <Avatar
                        sx={{
                            backgroundColor: isActive ? '#56a358' : '#eb5b76',
                        }}
                    >
                        D
                    </Avatar>
                </ListItemAvatar>

                <ListItemText
                    primary={device.name ? `Device ${device.id}` : 'Unknown Device'}
                    secondary={`IP: ${device.mac_address} | Last Seen: ${new Date(device.last_seen * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} | Team assigned: ${device.team_assigned ? device.team_assigned : 'No team linked'}`}
                />

                <Box>
                    <Stack direction="row" spacing={1}>
                        {device.team_assigned ? (
                            <>
                                <Button variant="contained" color="primary" onClick={() => console.log('Fetch Data')}>
                                    Fetch Data
                                </Button>
                                <Button variant="outlined" color="error" onClick={onUnlinkDevice}>
                                    Unlink
                                </Button>
                            </>
                        ) : (
                            <Button
                                variant="contained"
                                sx={{
                                    backgroundColor: "#56a358"
                                }}
                                onClick={() => setIsPopupOpen(true)}
                            >
                                Establish Link
                            </Button>
                        )}
                    </Stack>
                </Box>
            </ListItemButton>

            {isPopupOpen && (
                <AssignTeamPopup
                    eventId={eventId}
                    deviceId={device.id} // Pass the device ID to the popup
                    onClose={() => setIsPopupOpen(false)}
                    onTeamSelect={handleTeamAssign}
                />
            )}
        </>
    );
}