import React, { useEffect, useState } from 'react';
import { createEvent, fetchEvents } from '../handlers/EventHandlers';
import { Event } from '../types/Types';
import EventsView from '../components/ListView/EventsView';
import EventListItem from '../components/ListView/EventsView/EventListItem';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import CreateEventModal from '../components/Modal/CreateEventModal';
import axios from 'axios';
import { Typography } from '@mui/material';

export default function EventsList() {
    const [events, setEvents] = useState<Event[]>([]);
    const [ongoingEvent, setOngoingEvent] = useState<Event | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEvent, setNewEvent] = useState({
        name: '',
        date: '',
        location: '',
        description: '',
        is_ongoing: false,
    });


    useEffect(() => {
        const loadEvents = async () => {
            try {
                const fetchedEvents = await fetchEvents();
                console.log('Fetched events:', fetchedEvents);
                setEvents(fetchedEvents);

                // Determine the ongoing event (if any)
                const ongoingEventId = (await axios.get('/events/getOnGoing')).data;
                const ongoing: Event | undefined = fetchedEvents.find((event: Event) => event.id === ongoingEventId);
                setOngoingEvent(ongoing || null);
            } catch (error) {
                console.error('Failed to fetch events:', error);
            }
        };

        loadEvents();
    }, []);

    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => setIsModalOpen(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewEvent((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateEvent = async (eventData: typeof newEvent) => {
        try {
            const createdEvent = await createEvent(eventData);
            setEvents((prev) => [...prev, createdEvent]); // Update the events list with the new event
            console.log('Event created successfully:', createdEvent);
        } catch (error) {
            console.error('Failed to create event:', error);
        }
    };

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Events</h1>
            </header>

            {/* If an event is ongoing, show that event's details */}
            {ongoingEvent && (
                <div className="mb-6 p-2 rounded-lg shadow-sm bg-white animate-pulse-glow ">
                    <h1 className="font-bold text-lg ml-2">Ongoing Event</h1>
                    <div className="w-[98%]">
                        <Typography variant="h6" className="font-bold text-lg ml-2">
                            {ongoingEvent.name}
                        </Typography>
                    </div>
                </div>
            )}

            {/* Create new Event button component */}
            <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                size="medium"
                className="w-[180px] rounded-md font-bold text-lg"
                onClick={handleOpenModal}
            >
                Create New Event
            </Button>

            <CreateEventModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onCreate={handleCreateEvent}
                eventData={newEvent}
                onInputChange={handleInputChange}
            />

            {/* List of Upcoming Events component */}
            <h1 className="font-bold text-lg ml-2 mt-2">Upcoming Events</h1>
            <div className="overflow-auto max-h-[58vh] rounded-lg">
                <EventsView items={events} ongoingEventId={ongoingEvent ? ongoingEvent.id : null} />
            </div>

        </div>
    );
}
