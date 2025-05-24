export const fetchScoresById = async (teamId: number, raceId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/scores/${teamId}/${raceId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch Scores');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching Race:', error);
        return null;
    }
};