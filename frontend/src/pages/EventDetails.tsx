import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TeamsView from '../components/ListView/TeamsView';
import { createTeam, fetchTeamsByEventId } from '../handlers/TeamHandlers';
import { createRace, fetchRacesByEventId } from '../handlers/RaceHandlers';
import RacesView from '../components/ListView/RacesView';
import EventSummary from '../components/EventDetails/EventSummary';
import Button from '@mui/material/Button';
import EditIcon from '@mui/icons-material/Edit';
import { editEvent, startEvent, stopEvent } from '../handlers/EventHandlers';
import { EventDraft, RaceDraft, TeamDraft } from '../types/Types';
import CSVUploader from '../components/EventDetails/CSVUploader';
import { Modal, useTheme } from '@mui/material';
import EditEventModal from '../components/Modal/EditEventModal';
import CreateTeamModal from '../components/Modal/CreateTeamModal';
import { useNotification } from '../contexts/NotificationContext';
import BackButton from '../components/navigation/BackButton';
import NotFound from '../components/Responses/NotFound';
import { useFetch } from '../hooks/useFetch';
import { useEventDetails } from '../hooks/useEventDetails';
import Loading from '../components/Responses/Loading';
import CreateRaceModal from '../components/Modal/CreateRaceModal';
import IconButton from '@mui/material/IconButton';
import AddIcon from '@mui/icons-material/Add';

export default function EventDetails() {
    const { addNotification } = useNotification();
    const navigate = useNavigate();
    const theme = useTheme();
    const { eventId } = useParams<{ eventId: string }>();
    const [newTeam, setNewTeam] = useState<TeamDraft>();
    const [newRace, setNewRace] = useState<RaceDraft>();
    const [_, setImportData] = useState<any>(null); // TODO: Add typing to import
    const [popupOpen, setPopupOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editEventData, setEditEventData] = useState<EventDraft>();
    const [teamModalOpen, setTeamModalOpen] = useState(false);
    const [raceModalOpen, setRaceModalOpen] = useState(false);

    const { event, eventLoading, isOngoing, refetchEvent, refetchOngoing, isNotFound } =
        useEventDetails(Number(eventId));

    const {
        data: teams,
        loading: teamsLoading,
        refetch: refetchTeams,
    } = useFetch(() => fetchTeamsByEventId(Number(eventId)), [eventId]);

    const {
        data: races,
        loading: racesLoading,
        refetch: refetchRaces,
    } = useFetch(() => fetchRacesByEventId(Number(eventId)), [eventId]);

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

            refetchOngoing();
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

            refetchOngoing();
        } catch (error) {
            console.error('Failed to end event:', error);
        }
    };

    const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditEventData((prev) => (prev ? { ...prev, [name]: value } : undefined));
    };

    const handleEditEvent = async (updatedData: typeof editEventData) => {
        if (!eventId) return;
        try {
            if (!updatedData) {
                console.error('No updated data provided for editing event');
                return;
            }
            await editEvent(Number(eventId), updatedData);
            refetchEvent();
        } catch (error) {
            console.error('Failed to edit event:', error);
        }
        setEditModalOpen(false);
    };

    const handleTeamInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewTeam((prev) => {
            const safePrev = prev ?? {
                name: '',
                vehicle_type: '',
                vehicle_class: '',
                event_id: Number(eventId),
            };
            return {
                ...safePrev,
                [name]:
                    name === 'event_id' || name === 'position' || name === 'lap_time'
                        ? Number(value)
                        : value,
            };
        });
    };

    const handleCreateTeam = async (teamData: typeof newTeam) => {
        if (!teamData) {
            console.error('No team data provided for creating team');
            return;
        }
        try {
            await createTeam(teamData);
            setTeamModalOpen(false);
            refetchTeams();
        } catch (error) {
            console.error(error);
        }
    };

    const handleRaceInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewRace(
            (prev) =>
                ({
                    name: prev?.name ?? '',
                    race_type: prev?.race_type ?? '',
                    start_time: prev?.start_time ?? '',
                    event_id: prev?.event_id ?? Number(eventId),
                    [name]: name === 'event_id' ? Number(value) : value,
                }) as RaceDraft
        );
    };

    const handleCreateRace = async (raceData: typeof newRace) => {
        try {
            if (raceData) {
                await createRace(raceData);
                setRaceModalOpen(false);
                refetchRaces();
            }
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
        } as RaceDraft);
        setRaceModalOpen(true);
    };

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

    if (eventLoading || teamsLoading || racesLoading) {
        return <Loading />;
    }

    if (isNotFound || !event) {
        return <NotFound itemType="Event" route="/events" />;
    }

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none w-full">
            <header className="mb-4 flex justify-between w-full items-center">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route="/events" />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300 ">
                        {event?.name}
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
                    <div className="flex-1 bg-[#f6f6f6] dark:bg-[#242838] rounded-lg p-4 shadow-md overflow-y-auto list-scroll-container relative">
                        <div className="flex justify-between items-center mb-2">
                            <h1 className="font-bold text-lg ml-2 dark:text-white">Races</h1>
                            <IconButton
                                color="primary"
                                onClick={handleOpenRaceModal}
                                size="small"
                                sx={{
                                    color: theme.palette.text.secondary,
                                }}
                            >
                                <AddIcon />
                            </IconButton>
                        </div>
                        <RacesView items={races ?? []} />
                    </div>

                    <div className="flex-1 bg-[#f6f6f6] dark:bg-[#242838] rounded-lg p-4 shadow-md overflow-y-auto list-scroll-container relative">
                        <div className="flex justify-between items-center mb-2">
                            <h1 className="font-bold text-lg ml-2 dark:text-white">Teams</h1>
                            <IconButton
                                color="primary"
                                onClick={handleOpenRaceModal}
                                size="small"
                                sx={{
                                    color: theme.palette.text.secondary,
                                }}
                            >
                                <AddIcon />
                            </IconButton>
                        </div>
                        <TeamsView items={teams ?? []} />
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
                eventData={editEventData ?? { name: '', date: '', location: '', description: '' }}
                onInputChange={handleEditInputChange}
            />
            <CreateTeamModal
                isOpen={teamModalOpen}
                onClose={() => setTeamModalOpen(false)}
                onCreate={handleCreateTeam}
                teamData={
                    newTeam ?? {
                        name: '',
                        vehicle_type: '',
                        vehicle_class: '',
                        event_id: Number(eventId),
                    }
                }
                onInputChange={handleTeamInputChange}
            />

            <CreateRaceModal
                isOpen={raceModalOpen}
                onClose={() => setRaceModalOpen(false)}
                onCreate={handleCreateRace}
                raceData={
                    newRace ?? {
                        name: '',
                        race_type: '',
                        start_time: '',
                        event_id: Number(eventId),
                    }
                }
                onInputChange={handleRaceInputChange}
                eventId={Number(eventId)}
            />
        </div>
    );
}
