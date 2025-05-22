export const fetchTeams = async (id: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/teams/?event_id=${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch teams');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching teams:', error);
        return [];
    }
};

export const fetchTeamById = async (id: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/teams/${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch team');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching team:', error);
    }
};

export const createTeam = async (teamData: {
    name: string;
    vehicle_type: string;
    vehicle_class: string;
    event_id: number;
    position?: number;
    lap_time?: number;
}): Promise<any> => {
    try {
        const response = await fetch('http://localhost:8000/teams/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teamData),
        });
        if (!response.ok) {
            throw new Error('Failed to create team');
        }
        return await response.json();
    } catch (error) {
        console.error('Error creating team:', error);
        throw error;
    }
};

export const updateTeam = async (
    teamId: number,
    teamData: {
        name?: string;
        vehicle_type?: string;
        vehicle_class?: string;
        event_id?: number;
        position?: number;
        lap_time?: number;
    }
): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/teams/${teamId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teamData),
        });
        if (!response.ok) {
            throw new Error('Failed to update team');
        }
        return await response.json();
    } catch (error) {
        console.error('Error updating team:', error);
        throw error;
    }
};