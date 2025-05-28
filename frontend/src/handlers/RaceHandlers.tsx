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

export const fetchRacesByEventId = async (eventId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/races/event/${eventId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch Races by Event ID');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching races by Event ID:', error);
        return null;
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

export async function createRace(raceData: {
    name: string;
    race_type: string;
    start_time: string;
    event_id: number;
}) {
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/races/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(raceData),
    });
    if (!response.ok) {
        throw new Error('Failed to create race');
    }
    return await response.json();
}