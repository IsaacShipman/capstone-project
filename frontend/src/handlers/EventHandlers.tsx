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

export const fetchOngoingEventByAPI = async (): Promise<any> => {
    try {
        const response = await fetch('http://localhost:8000/events/ongoing');
        if (!response.ok) {
            throw new Error('Failed to fetch ongoing event');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching ongoing event:', error);
        return null;
    }
};

export const startEvent = async (): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/events/ongoing`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to start event');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error starting event:', error);
        throw error;
    }
};

export const stopEvent = async (): Promise<any> => {
    try {
        const response = await fetch('http://localhost:8000/events/ongoing', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to stop event');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error stopping event:', error);
        throw error;
    }
};

export const createEvent = async (eventData: {
    name: string;
    date: string;
    location: string;
    description: string;
}): Promise<any> => {
    try {
        const response = await fetch('http://localhost:8000/events/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventData),
        });

        if (!response.ok) {
            throw new Error('Failed to create event');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error creating event:', error);
        throw error;
    }
};