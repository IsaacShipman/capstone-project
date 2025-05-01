import { useState, useEffect } from 'react';

import { Monitor } from '@mui/icons-material';
import { Typography } from '@mui/material';

import { fetchTeams } from '../handlers/TeamHandlers'; // Import fetchTeams from TeamHandlers

import EnergyMonitorDeviceList from '../components/ListView/MonitorsView/MonitorListItem'; // Import the MonitorListItem component


export default function EnergyMonitor() {
    const [teams, setTeams] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Fetch teams data
    const fetchTeamsData = async () => {
        setLoading(true);
        try {
            const data = await fetchTeams();
            setTeams(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching teams:', error);
            setTeams([]);
        } finally {
            setLoading(false);
        }
    };

    // Link Raspberry Pi
    const linkRaspberryPi = (teamId: number, deviceId: number) => {
        console.log(`Linking device ${deviceId} to team ${teamId}`);
        // Placeholder for backend call to link the device to the team
        // Example: await api.linkDeviceToTeam(teamId, deviceId);
        setTeams((prevTeams) =>
            prevTeams.map((team) =>
                team.id === teamId
                    ? {
                          ...team,
                          linkedDevice: {
                              id: deviceId,
                              name: `Device ${deviceId}`,
                              status: 'connected',
                          },
                      }
                    : team
            )
        );
    };

    // Unlink Raspberry Pi
    const unlinkRaspberryPi = (teamId: number) => {
        console.log(`Unlinking device from team ${teamId}`);
        // Placeholder for backend call to unlink the device from the team
        // Example: await api.unlinkDeviceFromTeam(teamId);
        setTeams((prevTeams) =>
            prevTeams.map((team) =>
                team.id === teamId ? { ...team, linkedDevice: undefined } : team
            )
        );
    };

    useEffect(() => {
        fetchTeamsData();
    }, []);

    return (
        <div>
            <Typography fontSize={30}>Energy Monitor Page</Typography>
            <p>Manage the connections of multiple Raspberry Pi devices.</p>

            <Typography fontSize={20} style={{ marginTop: '20px' }}>
                {' '}
                Currently linked devices:
            </Typography>

            <EnergyMonitorDeviceList />

            <Typography fontSize={20} style={{ marginTop: '20px' }}>
                Available devices:
            </Typography>
            <div style={{ marginTop: '20px' }}></div>
        </div>
    );
}
