import React, { useEffect, useState } from 'react';
import { fetchEvents } from '../handlers/EventHandlers';
import { Event } from '../types/Types';
import EventsView from '../components/ListView/EventsView';
import EventListItem from '../components/ListView/EventsView/EventListItem';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import { Box, Checkbox, FormControlLabel, Modal, TextField } from '@mui/material';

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
                const ongoing = fetchedEvents.find((event: Event) => event.is_ongoing);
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

    const handleCreateEvent = () => {
        // Add logic to create a new event (e.g., API call)
        console.log('Creating event:', newEvent);
        setIsModalOpen(false);
        // Optionally, update the events list with the new event
        setEvents((prev) => [
            ...prev,
            {
                id: events.length + 1,
                ...newEvent,
                is_ongoing: false,
                date: new Date().toISOString(), // Example date
                location: 'Unknown', // Placeholder location
                created_at: new Date().toISOString(), // Example created_at
            },
        ]);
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
                        <EventListItem event={ongoingEvent} />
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

            <Modal open={isModalOpen} onClose={handleCloseModal} >
                <Box
                    sx={{
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 400,
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 4,
                        borderRadius: 2,
                        position: 'relative',
                    }}
                >
                    {/* Close Button */}
                    <Button
                        onClick={handleCloseModal}
                        sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            minWidth: 'auto',
                            padding: 0,
                            fontSize: '1.2rem',
                            lineHeight: 1,
                        }}
                    >
                        ✖
                    </Button>

                    <h2 className="text-xl font-bold mb-4">Create New Event</h2>
                    <TextField
                        label="Event Name"
                        name="name"
                        fullWidth
                        margin="normal"
                        value={newEvent.name}
                        onChange={handleInputChange}
                        InputLabelProps={{
                            style: { fontSize: '1.2rem' },
                        }}

                    />
                    <TextField
                        label="Event Date"
                        name="date"
                        type="datetime-local"
                        fullWidth
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                        value={newEvent.date}
                        onChange={handleInputChange}
                    />
                    <TextField
                        label="Event Location"
                        name="location"
                        fullWidth
                        margin="normal"
                        value={newEvent.location}
                        onChange={handleInputChange}
                        InputLabelProps={{
                            style: { fontSize: '1.2rem' },
                        }}
                    />
                    <TextField
                        label="Event Description"
                        name="description"
                        fullWidth
                        margin="normal"
                        multiline
                        rows={3}
                        value={newEvent.description}
                        onChange={handleInputChange}
                        InputLabelProps={{
                            style: { fontSize: '1.2rem' },
                        }}
                    />
                    <FormControlLabel
                        control={
                            <Checkbox
                                name="is_ongoing"
                                checked={newEvent.is_ongoing}
                                onChange={handleInputChange}
                            />
                        }
                        label="Is Ongoing"
                    />
                    <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        className="mt-4"
                        onClick={handleCreateEvent}
                        sx={{
                            fontSize: '1.2rem', // Increase the font size
                            fontWeight: 'bold', // Optional: Make the text bold
                        }}
                    >
                        Create Event
                    </Button>
                </Box>
            </Modal>

            {/* List of Upcoming Events component */}
            <h1 className="font-bold text-lg ml-2 mt-2">Upcoming Events</h1>
            <div className="overflow-auto max-h-[58vh] rounded-lg">
                <EventsView items={events} />
            </div>

        </div>
    );
}
