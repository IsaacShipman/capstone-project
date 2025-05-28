import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TeamsView from '../components/ListView/TeamsView';
import { createTeam, fetchTeams } from '../handlers/TeamHandlers';
import { createRace, fetchRaces } from '../handlers/RaceHandlers';
import RacesView from '../components/ListView/RacesView';
import EventSummary from '../components/EventDetails/EventSummary';
import Button from '@mui/material/Button';
import EditIcon from '@mui/icons-material/Edit';
import {
    editEvent,
    fetchEventById,
    fetchOngoingEventByAPI,
    startEvent,
    stopEvent,
} from '../handlers/EventHandlers';
import { Event } from '../types/Types';
import CSVUploader from '../components/EventDetails/CSVUploader';
import { Modal } from '@mui/material';
import EditEventModal from '../components/Modal/EditEventModal';
import CreateTeamModal from '../components/Modal/CreateTeamModal';
import { useNotification } from '../contexts/NotificationContext';
import BackButton from '../components/navigation/BackButton';
import CreateRaceModal from '../components/Modal/CreateRaceModal';

export default function EventDetails() {
    const navigate = useNavigate();
    const { eventId } = useParams<{ eventId: string }>();
    const [event, setEvent] = useState<Event>();
    const [teams, setTeams] = useState([]);
    const [popupOpen, setPopupOpen] = useState(false);
    const [isOngoing, setIsOngoing] = useState(false);
    const [_, setImportData] = useState<any>(null);
    const [races, setRaces] = useState([]);
    const { addNotification } = useNotification();

    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editEventData, setEditEventData] = useState({
        name: '',
        date: '',
        location: '',
        description: '',
    });

    const [teamModalOpen, setTeamModalOpen] = useState(false);
    const [newTeam, setNewTeam] = useState({
        name: '',
        vehicle_type: '',
        vehicle_class: '',
        event_id: Number(eventId),
    });

    const [raceModalOpen, setRaceModalOpen] = useState(false);
    const [newRace, setNewRace] = useState({
        name: '',
        race_type: '',
        start_time: '',
        event_id: Number(eventId),
    });

    useEffect(() => {
        const loadTeams = async () => {
            try {
                const fetchedTeams = await fetchTeams(Number(eventId));
                setTeams(fetchedTeams);
            } catch (error) {
                console.error('Failed to fetch teams:', error);
            }
        };

        const loadRaces = async () => {
            try {
                const fetchedRaces = await fetchRaces(Number(eventId));
                setRaces(fetchedRaces);
            } catch (error) {
                console.error('Failed to fetch races:', error);
            }
        };

        const loadEvent = async () => {
            try {
                if (!eventId) {
                    console.error('Event ID is not defined');
                    return;
                }
                const fetchedEvent = await fetchEventById(Number(eventId));
                setEvent(fetchedEvent);

                try {
                    const ongoingEvent = await fetchOngoingEventByAPI();
                    console.log('Ongoing event:', ongoingEvent, 'Event ID:', eventId);

                    if (ongoingEvent && eventId === ongoingEvent.toString()) {
                        setIsOngoing(true);
                    } else {
                        setIsOngoing(false);
                    }
                } catch (error) {
                    console.error('Failed to fetch ongoing event:', error);
                }
            } catch (error) {
                console.error('Failed to fetch event:', error);
            }
        };

        loadEvent();
        loadTeams();
        loadRaces();
    }, [eventId]);

    const handlePopupOpen = () => {
        setPopupOpen(true);
    };

    const handlePopupClose = () => {
        setPopupOpen(false);
    };

    const handleStartEvent = async () => {
        try {
            if (!eventId) {
                console.error('Event ID is not defined');
                return;
            }
            await startEvent(Number(eventId));

            addNotification({
                type: 'success',
                message: 'Event started successfully',
            });

            setIsOngoing(true); // Update the state to reflect the ongoing event
        } catch (error) {
            console.error('Failed to start event:', error);
        }
    };

    const handleEndEvent = async () => {
        try {
            await stopEvent();
            addNotification({
                type: 'info',
                message: 'Event ended successfully',
            });

            setIsOngoing(false); // Update the state to reflect the event has ended
        } catch (error) {
            console.error('Failed to end event:', error);
        }
    };

    const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditEventData((prev) => ({ ...prev, [name]: value }));
    };

    const handleEditEvent = async (updatedData: typeof editEventData) => {
        if (!eventId) return;
        try {
            await editEvent(Number(eventId), updatedData);
            const updatedEvent = await fetchEventById(Number(eventId));
            setEvent(updatedEvent);
        } catch (error) {
            console.error('Failed to edit event:', error);
        }
        setEditModalOpen(false);
    };

    const handleTeamInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewTeam((prev) => ({
            ...prev,
            [name]:
                name === 'event_id' || name === 'position' || name === 'lap_time'
                    ? Number(value)
                    : value,
        }));
    };

    const handleCreateTeam = async (teamData: typeof newTeam) => {
        try {
            await createTeam(teamData);
            setTeamModalOpen(false);
            // Optionally refresh the teams list:
            const updatedTeams = await fetchTeams(teamData.event_id);
            setTeams(updatedTeams);
        } catch (error) {
            // Handle error (show message, etc.)
            console.error(error);
        }
    };

    const handleRaceInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
        setNewRace((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCreateRace = async (raceData: typeof newRace) => {
        try {
            await createRace(raceData);
            setRaceModalOpen(false);
            // Refresh the races list:
            const updatedRaces = await fetchRaces(raceData.event_id);
            setRaces(updatedRaces);
        } catch (error) {
            console.error(error);
        }
    };

    const handleOpenRaceModal = () => {
        setNewRace({
            name: '',
            race_type: '',
            start_time: '',
            event_id: Number(eventId),
        });
        setRaceModalOpen(true);
    };

    // Update newTeam.event_id when eventId changes
    useEffect(() => {
        setNewTeam((prev) => ({
            ...prev,
            event_id: Number(eventId),
        }));
    }, [eventId]);

    // Modified version to reset the form when opening
    const handleOpenTeamModal = () => {
        // Reset form with current eventId when opening modal
        setNewTeam({
            name: '',
            vehicle_type: '',
            vehicle_class: '',
            event_id: Number(eventId),
        });
        setTeamModalOpen(true);
    };

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none w-full">
            <header className="mb-4 flex justify-between w-full items-center">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route="/events" />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300 ">
                        Event {eventId} Details
                    </h1>
                </div>
                <div className="flex gap-4 flex-1 justify-end">
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        className="w-[180px] rounded-md font-bold text-lg"
                        sx={{ alignSelf: 'right' }}
                        onClick={() => navigate(`/events/${eventId}/leaderboard`)}
                    >
                        Leaderboard
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        className="w-[180px] rounded-md font-bold text-lg"
                        sx={{ alignSelf: 'right' }}
                        onClick={handleOpenRaceModal}
                    >
                        Create Race
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        className="w-[180px] rounded-md font-bold text-lg"
                        sx={{ alignSelf: 'right' }}
                        onClick={handleOpenTeamModal} // Use the new handler instead
                    >
                        Add Team
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        className="flex-1 rounded-md font-bold text-lg max-w-[150px]"
                        sx={{ alignSelf: 'right' }}
                        onClick={handlePopupOpen}
                    >
                        Import Teams
                    </Button>

                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<EditIcon />}
                        size="large"
                        className="flex-1 rounded-md font-bold text-lg max-w-[150px]"
                        onClick={() => {
                            if (event) {
                                setEditEventData({
                                    name: event.name ?? '',
                                    date: event.date ?? '',
                                    location: event.location ?? '',
                                    description: event.description ?? '',
                                });
                                setEditModalOpen(true);
                            }
                        }}
                    >
                        Edit Event
                    </Button>

                    {isOngoing ? (
                        <Button
                            variant="contained"
                            color="secondary"
                            size="large"
                            className="flex-1 rounded-md font-bold text-lg max-w-[150px]"
                            onClick={() => handleEndEvent()}
                        >
                            End Event
                        </Button>
                    ) : (
                        <Button
                            variant="contained"
                            color="success"
                            size="large"
                            className="flex-1 rounded-md font-bold text-lg max-w-[150px]  "
                            onClick={() => handleStartEvent()}
                        >
                            Start Event
                        </Button>
                    )}
                </div>
            </header>

            <div className="flex flex-col gap-4 w-full h-[85vh] overflow-y-auto">
                {event && <EventSummary event={event} isOngoing={isOngoing} />}

                <div className="flex gap-4 w-full overflow-y-auto pb-2">
                    <div className="flex-1 bg-[#f6f6f6] dark:bg-[#242838] rounded-lg p-4 shadow-md overflow-y-auto list-scroll-container">
                        <h1 className="font-bold text-lg ml-2 dark:text-white">Races</h1>
                        <RacesView items={races} />
                    </div>

                    <div className="flex-1 bg-[#f6f6f6] dark:bg-[#242838] rounded-lg p-4 shadow-md overflow-y-auto list-scroll-container">
                        <h1 className="font-bold text-lg ml-2 dark:text-white">Teams</h1>
                        <TeamsView items={teams} />
                    </div>
                </div>

                <Modal open={popupOpen} onClose={handlePopupClose}>
                    <CSVUploader
                        onData={setImportData}
                        onClose={handlePopupClose}
                        eventId={Number(eventId)}
                    />
                </Modal>
            </div>
            <EditEventModal
                isOpen={editModalOpen}
                onClose={() => setEditModalOpen(false)}
                onEdit={handleEditEvent}
                eventData={editEventData}
                onInputChange={handleEditInputChange}
            />

            <CreateTeamModal
                isOpen={teamModalOpen}
                onClose={() => setTeamModalOpen(false)}
                onCreate={handleCreateTeam}
                teamData={newTeam}
                onInputChange={handleTeamInputChange}
            />

            <CreateRaceModal
                isOpen={raceModalOpen}
                onClose={() => setRaceModalOpen(false)}
                onCreate={handleCreateRace}
                raceData={newRace}
                onInputChange={handleRaceInputChange}
                eventId={Number(eventId)}
            />
        </div>
    );
}
