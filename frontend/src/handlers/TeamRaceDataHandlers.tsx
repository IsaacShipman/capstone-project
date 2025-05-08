export const fetchTeamRaceDataById = async (eventId: number, teamId: number, raceId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/team-data/${eventId}/${teamId}/${raceId}/data`);
        if (!response.ok) {
            throw new Error('Failed to fetch team data');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching team data:', error);
    }
};
