export const fetchRaces = async (eventId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/races/?event_id=${eventId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch Races');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching Races:', error);
        return [];
    }
};
