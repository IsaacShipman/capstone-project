import Button from '@mui/material/Button';
import DashboardSummary from '../components/Dashboard/DashboardSummary';
import AddIcon from '@mui/icons-material/Add';
import { useState } from 'react';
import {
    createEvent,
    deleteEvent,
    fetchEvents,
    fetchOngoingEventByAPI,
    startEvent,
    stopEvent,
} from '../handlers/EventHandlers';
import { Event, EventDraft } from '../types/Types';
import EventsView from '../components/ListView/EventsView';
import CreateEventModal from '../components/Modal/CreateEventModal';
import { useNotification } from '../contexts/NotificationContext';
import { useFetch } from '../hooks/useFetch';
import NotFound from '../components/Responses/NotFound';
import Loading from '../components/Responses/Loading';

export default function Dashboard() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEvent, setNewEvent] = useState<EventDraft>({
        name: '',
        date: '',
        location: '',
        description: '',
    });
    const { addNotification } = useNotification();
    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => setIsModalOpen(false);

    const {
        data: events,
        loading: eventsLoading,
        isNotFound: isEventsNotFound,
        refetch: refetchEvents,
    } = useFetch(() => fetchEvents(), []);

    const { data: ongoingEventId, refetch: refetchOngoingEvent } = useFetch(
        () => fetchOngoingEventByAPI(),
        []
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewEvent((prev) => ({ ...prev, [name]: value }));
    };

    // Create a new event, updating database and state
    const handleCreateEvent = async (eventData: typeof newEvent) => {
        try {
            const createdEvent = await createEvent(eventData);
            refetchEvents();
            console.log('Event created successfully:', createdEvent);
        } catch (error) {
            console.error('Failed to create event:', error);
        }
    };

    const handleToggleEventStatus = async (eventId: number, currentlyOngoing: boolean) => {
        try {
            if (currentlyOngoing) {
                await stopEvent();
            } else {
                await startEvent(eventId);
            }

            refetchOngoingEvent();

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
            refetchEvents();
            if (ongoingEventId === eventId) {
                refetchOngoingEvent();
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

    if (eventsLoading) {
        return <Loading />;
    }

    if (isEventsNotFound || !events) {
        return <NotFound itemType="Events" route="/" />;
    }

    return (
        events && (
            <div className="flex flex-col gap-4 rounded-lg p-4">
                <header className="mb-4">
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300 ">
                        Dashboard
                    </h1>
                    {/* Search component */}
                </header>

                {/* Array of statistics component */}
                <div className="mb-4">
                    <DashboardSummary ongoingEventId={ongoingEventId} />
                </div>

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
                <h1 className="font-bold text-lg ml-2 mt-2 dark:text-white">Upcoming Events</h1>
                <div className="overflow-auto max-h-[48vh] rounded-lg list-scroll-container">
                    <EventsView
                        items={events}
                        ongoingEventId={ongoingEventId}
                        toggleEventStatus={handleToggleEventStatus}
                        deleteEvent={handleDeleteEvent}
                    />
                </div>
            </div>
        )
    );
}
