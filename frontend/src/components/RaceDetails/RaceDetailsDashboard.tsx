import { useEffect, useState } from 'react';
import { Race, TeamRaceData, Event } from '../../types/Types';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import RaceTrackVisual from './RaceTrackVisual';
import { fetchEventById } from '../../handlers/EventHandlers';
import axios from 'axios';
import { Button } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import EditIcon from '@mui/icons-material/Edit';
import Box from '@mui/material/Box';
import { useFetch } from '../../hooks/useFetch';
import { useNavigate } from 'react-router-dom';

interface RaceDetailsDashboardProps {
    raceData: Race;
}

const RaceDetailsDashboard: React.FC<RaceDetailsDashboardProps> = ({ raceData }) => {
    const [currentRaceData, setcurrentRaceData] = useState<Race>(raceData);
    const [isEditing, setIsEditing] = useState(false);
    const [newRace, setNewRace] = useState<Race>(raceData);
    const navigate = useNavigate();

    const {
        data: event,
        loading: eventLoading,
        isNotFound: isEventNotFound,
    } = useFetch(() => fetchEventById(raceData.event_id), [currentRaceData]);

    useEffect(() => {
        setNewRace(raceData);
        setcurrentRaceData(raceData);
    }, [raceData]);

    const raceTypeOptions = [
        { value: 'drag', label: 'Drag' },
        { value: 'agility', label: 'Agility' },
        { value: 'endurance', label: 'Endurance' },
    ];

    const formatDate = (dateString: string | null | undefined): string => {
        if (!dateString) return 'Invalid';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('en-NZ', {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            });
        } catch {
            return 'Invalid';
        }
    };

    if (isEventNotFound || !event) {
        return <div className="text-gray-800 dark:text-white">Event not found</div>;
    }

    return (
        <div className="flex flex-col h-full p-4 gap-6 overflow-hidden">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-[#2C3E50] dark:text-white">
                    Race {currentRaceData.id}:{' '}
                    {isEditing ? (
                        <input
                            className="border border-gray-300 rounded px-2 py-1 text-black"
                            value={newRace.name}
                            onChange={(e) =>
                                setNewRace({ ...currentRaceData, name: e.target.value })
                            }
                        />
                    ) : (
                        currentRaceData.name
                    )}
                </h1>
                <Box>
                    {isEditing ? (
                        <>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<SaveIcon />}
                                onClick={async () => {
                                    try {
                                        setcurrentRaceData(newRace);
                                        await axios.put(`/races/${newRace.id}`, newRace);
                                        setIsEditing(false);
                                    } catch (error) {
                                        console.error('Failed to update race:', error);
                                    }
                                }}
                                sx={{ mr: 1 }}
                            >
                                Save
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                startIcon={<CancelIcon />}
                                onClick={() => {
                                    setNewRace(currentRaceData);
                                    setIsEditing(false);
                                }}
                            >
                                Cancel
                            </Button>
                        </>
                    ) : (
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<EditIcon />}
                            onClick={() => setIsEditing(true)}
                        >
                            Edit Details
                        </Button>
                    )}
                </Box>
            </div>

            <div className="grid grid-cols-3 gap-6 flex-grow min-h-0">
                <div className="flex flex-col gap-6 overflow-auto">
                    {/* Race Info */}
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-white">
                            Race Information
                        </h2>
                        <div className="grid grid-cols-2 gap-2 text-gray-600 dark:text-gray-200">
                            <div>Race Type:</div>
                            {isEditing ? (
                                <select
                                    value={newRace.race_type || ''}
                                    onChange={(e) =>
                                        setNewRace({
                                            ...currentRaceData,
                                            race_type: e.target.value,
                                        })
                                    }
                                    className="border rounded px-2 py-1"
                                >
                                    {raceTypeOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="font-medium">
                                    {currentRaceData.race_type
                                        ? currentRaceData.race_type.charAt(0).toUpperCase() +
                                          currentRaceData.race_type.slice(1)
                                        : 'Invalid'}
                                </div>
                            )}

                            <div className="font-medium">Event: </div>
                            <div
                                className="font-medium cursor-pointer "
                                onClick={() => navigate(`/events/${event.id}`)}
                            >
                                {event.name}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col flex-grow min-h-0 bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-white">
                            Time Information
                        </h2>
                        <div className="grid grid-cols-2 gap-2 text-gray-600 dark:text-gray-200">
                            <div>Start Time:</div>
                            {isEditing ? (
                                <input
                                    type="datetime-local"
                                    className="border rounded px-2 py-1"
                                    value={
                                        newRace.start_time ? newRace.start_time.slice(0, 16) : ''
                                    }
                                    onChange={(e) =>
                                        setNewRace({
                                            ...newRace,
                                            start_time: new Date(e.target.value).toISOString(),
                                        })
                                    }
                                />
                            ) : (
                                <div className="font-medium">
                                    {formatDate(currentRaceData.start_time)}
                                </div>
                            )}

                            <div>End Time:</div>
                            {isEditing ? (
                                <input
                                    type="datetime-local"
                                    className="border rounded px-2 py-1"
                                    value={newRace.end_time ? newRace.end_time.slice(0, 16) : ''}
                                    onChange={(e) =>
                                        setNewRace({
                                            ...newRace,
                                            end_time: new Date(e.target.value).toISOString(),
                                        })
                                    }
                                />
                            ) : (
                                <div className="font-medium">
                                    {formatDate(currentRaceData.end_time)}
                                </div>
                            )}

                            <div>Created At:</div>
                            <div className="font-medium">
                                {formatDate(currentRaceData.created_at)}
                            </div>

                            <div>Updated At:</div>
                            <div className="font-medium">
                                {formatDate(currentRaceData.updated_at)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-span-2 flex flex-col bg-white dark:bg-gray-800 shadow-md rounded-lg p-4 overflow-hidden">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-white">
                        Track Overview
                    </h2>
                    <div className="flex-grow overflow-hidden flex items-center justify-center">
                        <RaceTrackVisual highlights={[]} type={newRace.race_type} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RaceDetailsDashboard;
