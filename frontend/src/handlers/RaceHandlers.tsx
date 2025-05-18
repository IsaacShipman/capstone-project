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

export const fetchRaceById = async (eventId: number, raceId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/races/${raceId}/?event_id=${eventId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch Race');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching Race:', error);
        return null;
    }
};
