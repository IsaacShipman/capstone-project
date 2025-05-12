import axios from 'axios';


export const fetchRegisteredDevices = async () => {
    try {
        const response = await fetch(`http://localhost:8000/devices/registered`);
        if (!response.ok) {
            throw new Error('Failed to fetch devices');
        }
        const data = await response.json();

        // Map the response to rename `assigned_team` to `team_assigned`
        return data.map((device: any) => ({
            ...device,
            team_assigned: device.assigned_team, // Rename field
        }));
    } catch (error) {
        console.error('Error fetching devices:', error);
    }
};


export const assignDeviceToTeam = async (deviceId: number, teamId: string) => {
    try {
        const response = await fetch(`http://localhost:8000/devices/assign-team`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                device_id: deviceId, // Ensure device_id is sent as an integer
                assigned_team: teamId, // Ensure assigned_team is a string
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to assign device to team');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error assigning device to team:', error);
    }
};

