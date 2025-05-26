import { useEffect, useRef, useState } from 'react';
import { Race, TeamRaceData } from '../../types/Types';
import { fetchSpecificRaceTeamDataById } from '../../handlers/TeamRaceDataHandlers';
import { useTheme } from '@mui/material';
import RaceTrackVisual from './RaceTrackVisual';
interface RaceDetailsDashboardProps {
    raceData: Race;
}

const RaceDetailsDashboard: React.FC<RaceDetailsDashboardProps> = ({ raceData }) => {
    const [raceTeamData, setRaceTeamData] = useState<Record<number, TeamRaceData[] | null>>({});
    const [markOn, setMarkOn] = useState<string>(raceData.mark_on ?? 'time');

    useEffect(() => {
        const fetchRaceData = async () => {
            const response = await fetchSpecificRaceTeamDataById(raceData.id);
            if (!response) {
                console.warn('No data found for race');
                return;
            }
            const newRaceData: Record<number, TeamRaceData[]> = {};
            Object.entries(response).forEach(([teamId, teamData]) => {
                newRaceData[Number(teamId)] = teamData as TeamRaceData[];
            });
            setRaceTeamData(newRaceData);
        };

        fetchRaceData();
    }, []);

    useEffect(() => {
        setMarkOn(raceData.mark_on ?? '');
    }, [raceData.mark_on]);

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

    return (
        <div className="flex flex-col h-full p-4 gap-6 overflow-hidden">
            <h1 className="text-3xl font-bold text-[#2C3E50] dark:text-white">
                Race {raceData.id}: {raceData.name}
            </h1>

            <div className="grid grid-cols-3 gap-6 flex-grow min-h-0">
                <div className="flex flex-col gap-6 overflow-auto">
                    {/* Race Info */}
                    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-white">Race Information</h2>
                        <div className="grid grid-cols-2 gap-2 text-gray-600 dark:text-gray-200">
                            <div>Race Type:</div>
                            <div className="font-medium">{raceData.race_type ?? 'Invalid'}</div>

                            <div>Start Time:</div>
                            <div className="font-medium">{formatDate(raceData.start_time)}</div>

                            <div>End Time:</div>
                            <div className="font-medium">{formatDate(raceData.end_time)}</div>

                            <div>Created At:</div>
                            <div className="font-medium">{formatDate(raceData.created_at)}</div>

                            <div>Updated At:</div>
                            <div className="font-medium">{formatDate(raceData.updated_at)}</div>
                        </div>
                    </div>

                    <div className="flex flex-col flex-grow min-h-0 bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
                        <h2 className="text-xl font-semibold mb-2 text-gray-700 dark:text-white">Race Setting</h2>

                        <label htmlFor="mark-on-select" className="text-gray-600 dark:text-gray-300 mb-2 font-medium">
                            Mark On (Scoring Mode):
                        </label>

                        <select
                            id="mark-on-select"
                            className="p-2 border rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                            value={markOn}
                            onChange={(e) => {
                                const newValue = e.target.value;
                                if (newValue === markOn) return;
                                setMarkOn(newValue);

                                fetch(`/races/${raceData.id}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ mark_on: newValue }),
                                })
                                    .then((res) => {
                                        if (res.ok) {
                                            console.log("Updated successfully");
                                        } else {
                                            console.error("Failed to update");
                                        }
                                    });
                            }}
                        >
                            <option value="time">Time</option>
                            <option value="efficiency">Efficiency</option>
                        </select>
                    </div>

                </div>

                <div className="col-span-2 flex flex-col bg-white dark:bg-gray-800 shadow-md rounded-lg p-4 overflow-hidden">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-white">Track Overview</h2>
                    <div className="flex-grow overflow-hidden flex items-center justify-center">
                        <RaceTrackVisual highlights={[]} type={raceData.race_type} />
                    </div>
                </div>
            </div>
        </div>
    );

};

export default RaceDetailsDashboard;
