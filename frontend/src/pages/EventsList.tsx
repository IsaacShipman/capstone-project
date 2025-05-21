import React, { useEffect, useState } from 'react';
import {
    createEvent,
    deleteEvent,
    fetchEvents,
    fetchOngoingEventByAPI,
    startEvent,
} from '../handlers/EventHandlers';
import { Event } from '../types/Types';
import EventsView from '../components/ListView/EventsView';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import CreateEventModal from '../components/Modal/CreateEventModal';
import { Typography } from '@mui/material';
import { useNotification } from '../contexts/NotificationContext';

export default function EventsList() {
    const [events, setEvents] = useState<Event[]>([]);
    const [ongoingEventId, setOngoingEventId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEvent, setNewEvent] = useState({
        name: '',
        date: '',
        location: '',
        description: '',
    });
    const { addNotification } = useNotification();

    useEffect(() => {
        const loadEvents = async () => {
            try {
                const fetchedEvents = await fetchEvents();
                console.log('Fetched events:', fetchedEvents);
                setEvents(fetchedEvents);

                const fetchedOngoing = await fetchOngoingEventByAPI();
                setOngoingEventId(fetchedOngoing || null);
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

    const handleToggleEventStatus = async (eventId: number, currentlyOngoing: boolean) => {
        try {
            const newOngoingEventId = currentlyOngoing ? -1 : eventId;
            await startEvent(newOngoingEventId);

            setOngoingEventId(currentlyOngoing ? null : eventId);

            addNotification({
                type: currentlyOngoing ? 'info' : 'success',
                message: `Event "${eventId}" has been ${currentlyOngoing ? 'finished' : 'started'} successfully`,
            });
        } catch (error) {
            console.error('Failed to update event status:', error);
            addNotification({
                type: 'error',
                message: `Failed to update event status: ${(error as any).message}`,
            });
        }
    };

    const handleDeleteEvent = async (eventId: number) => {
        try {
            await deleteEvent(eventId);
            setEvents((prev) => prev.filter((event) => event.id !== eventId));
            if (ongoingEventId === eventId) {
                setOngoingEventId(null);
            }

            addNotification({
                type: 'info',
                message: `Event "${eventId}" has been deleted successfully`,
            });
        } catch (error) {
            console.error('Failed to delete event:', error);
            addNotification({
                type: 'error',
                message: `Failed to delete event: ${(error as any).message}`,
            });
        }
    };

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Events</h1>
            </header>

            {/* If an event is ongoing, show that event's details */}
            {ongoingEventId && (
                <div className="mb-6 p-2 rounded-lg shadow-sm bg-white animate-pulse-glow ">
                    <h1 className="font-bold text-lg ml-2">Ongoing Event</h1>
                    <div className="w-[98%]">
                        <Typography variant="h6" className="font-bold text-lg ml-2">
                            Event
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
                <EventsView
                    items={events}
                    ongoingEventId={ongoingEventId}
                    toggleEventStatus={handleToggleEventStatus}
                    deleteEvent={handleDeleteEvent}
                />
            </div>
        </div>
    );
}
