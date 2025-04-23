export const fetchEvents = async (): Promise<any> => {
    try {
        const response = await fetch('http://localhost:8000/events/');
        if (!response.ok) {
            throw new Error('Failed to fetch events');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching events:', error);
        return [];
    }
};

export const fetchEventById = async (id: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/events/${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch event');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching event:', error);
    }
};
