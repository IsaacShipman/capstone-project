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
        const response = await fetch('http://localhost:8000/events/getOnGoing');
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

export const startEvent = async (eventId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/events/setOnGoing/${eventId}`, {
            method: 'POST',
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
        const response = await fetch(`http://localhost:8000/events/setOnGoing`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to stop event');
        }
    } catch (error) {
        console.error('Error starting event:', error);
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

export const deleteEvent = async (eventId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/events/${eventId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        if (!response.ok) {
            throw new Error('Failed to delete event');
        }
    } catch (error) {
        console.error('Error deleting event:', error);
        throw error;
    }
};

export const editEvent = async (
    eventId: number,
    eventData: {
        name: string;
        date: string;
        location: string;
        description: string;
    }
): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/events/${eventId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventData),
        });

        if (!response.ok) {
            throw new Error('Failed to edit event');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error editing event:', error);
        throw error;
    }
};
