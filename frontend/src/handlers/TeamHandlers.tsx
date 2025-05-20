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
