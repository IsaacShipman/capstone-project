import React from 'react';
import { useParams } from 'react-router-dom';
export default function EventDetails() {
    const { eventId } = useParams<{ eventId: string }>();

    return (
        <div>
            <header>
                <h1 className="text-3xl font-black">Event {eventId} Details</h1>
            </header>
            <p>This is the event details page of the application.</p>
        </div>
    );
}
