import { useState, useEffect } from 'react';
import ListView from '../components/ListView';
import Button from '@mui/material/Button';
import TeamListItem from '../components/listitems/TeamListItem';
import { Monitor } from '@mui/icons-material';
import MonitorListItem from '../components/listitems/MonitorListItem';
import { Typography } from '@mui/material';

import { fetchTeams } from '../handlers/TeamHandlers'; // Import fetchTeams from TeamHandlers

export default function EnergyMonitor() {
    const [teams, setTeams] = useState<any[]>([]); 
    const [loading, setLoading] = useState(false);

    // Fetch teams data
    const fetchTeamsData = async () => { // Rename to avoid conflict with imported fetchTeams
        setLoading(true);
        try {
            const data = await fetchTeams(); // Use the imported fetchTeams
            setTeams(Array.isArray(data) ? data : []); 
        } catch (error) {
            console.error('Error fetching teams:', error);
            setTeams([]); 
        } finally {
            setLoading(false);
        }
    };

    // Link Raspberry Pi
    const linkRaspberryPi = (teamId: number) => {
        console.log(`Linking Raspberry Pi to team ${teamId}`);
        // Add logic to link Raspberry Pi
    };

    // Unlink Raspberry Pi
    const unlinkRaspberryPi = (teamId: number) => {
        console.log(`Unlinking Raspberry Pi from team ${teamId}`);
        // Add logic to unlink Raspberry Pi
    };

    useEffect(() => {
        fetchTeamsData(); // Call the renamed function
    }, []);

    return (
        <div>
            <Typography fontSize={30}>Energy Monitor Page</Typography>
            <p>Manage the connections of multiple Raspberry Pi devices.</p>

            <Typography fontSize={20} style={{ marginTop: '20px' }}> Currently linked devices:</Typography>
          
            <div style={{ marginTop: '20px' }}>
                {teams.map((team) => (
                    <MonitorListItem
                        key={team.id}
                        device={team}
                        linkDevice={linkRaspberryPi}
                        unlinkDevice={unlinkRaspberryPi}
                        fetchData={() => console.log(`Fetching data for team ${team.id}`)} // Placeholder for fetch data action
                    />
                ))}
            </div>
            <Typography fontSize={20} style={{ marginTop: '20px' }}>Available devices:</Typography>
            <div style={{ marginTop: '20px' }}>
                </div>


        </div>
    );
}