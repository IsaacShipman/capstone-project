import React from 'react';
import { useParams } from 'react-router-dom';
export default function EventDetails() {
    const { eventId } = useParams<{ eventId: string }>();

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId}</h1>
            </header>

            {/* Demonstrating how navigation can be done without sidebar */}
            <div className='flex flex-col gap-4 mt-4'>
                <a href={`/events/${eventId}/teams`}>
                    <button className="bg-blue-500 text-white font-bold py-2 px-4 rounded">
                        View Teams
                    </button>
                </a>

                <a href={`/events/${eventId}/races`}>
                    <button className="bg-blue-500 text-white font-bold py-2 px-4 rounded">
                        View Races
                    </button>
                </a>
            </div>

        </div>
    );
}
