import React, { useState, useEffect } from 'react';
import { useThemeMode } from '../../contexts/ThemeContext';
import RaceTrackVisual from '../RaceDetails/RaceTrackVisual';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { PowerViolation, Race } from '../../types/Types';
import { useFetch } from '../../hooks/useFetch';
import { fetchDataByTeam, fetchPowerViolations } from '../../handlers/TeamRaceDataHandlers';
import { useNavigate } from 'react-router-dom';

interface Highlight {
    startPercent: number;
    endPercent: number;
    time_sec: number;
    power: number;
}

interface RaceEnergyMapProps {
    teamId: string;
    eventId: number;
}

const RaceEnergyMap: React.FC<RaceEnergyMapProps> = ({ teamId, eventId }) => {
    const { theme } = useThemeMode();
    const navigate = useNavigate();
    const [currentRace, setCurrentRace] = useState<Race>();
    const [highlights, setHighlights] = useState<Highlight[]>([]);

    const {
        data: races,
        loading: racesLoading,
        isNotFound: isRacesNotFound,
    } = useFetch(() => fetchRacesByEventId(eventId), [eventId]);

    const {
        data: teamRaceData,
        loading: teamRaceDataLoading,
        isNotFound: isTeamRaceDataNotFound,
    } = useFetch(() => fetchDataByTeam(Number(teamId)), [teamId]);

    const {
        data: powerViolations,
        loading: violationsLoading,
        isNotFound: isViolationsNotFound,
    } = useFetch(() => {
        if (!teamId || !currentRace) return Promise.resolve([]);
        return fetchPowerViolations(Number(teamId), currentRace.id);
    }, [currentRace, teamId]);

    const getAnimDurationForRaceType = (type: string): number => {
        switch (type) {
            case 'endurance':
                return 2000;
            case 'agility':
                return 2000;
            case 'drag':
                return 1000;
            default:
                return 1000;
        }
    };

    useEffect(() => {
        if (races) {
            setCurrentRace(races[0]);
        }
    }, [races, eventId]);

    useEffect(() => {
        if (powerViolations && powerViolations.length > 0) {
            const violationHighlights = processViolationsToHighlights(powerViolations);
            if (JSON.stringify(violationHighlights) !== JSON.stringify(highlights)) {
                setHighlights(violationHighlights);
            }
        } else {
            setHighlights([]);
        }
    }, [powerViolations]);

    const processViolationsToHighlights = (violations: PowerViolation[]): Highlight[] => {
        if (!violations || violations.length === 0) {
            return [];
        }

        // Create one highlight per violation without merging
        return violations.map((violation) => ({
            startPercent: Math.max(0, violation.position_percent - 0.5),
            endPercent: Math.min(100, violation.position_percent + 0.5),
            time_sec: violation.time_sec,
            power: violation.power,
        }));
    };

    // Handle race selection change
    const handleRaceChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        if (!races) return;
        setHighlights([]);
        const selectedRace = races.find((race) => race.id === Number(event.target.value));
        if (selectedRace?.id !== currentRace?.id) {
            setCurrentRace(selectedRace);
        }
    };

    if (racesLoading) {
        return (
            <div
                className={`${theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-50 text-blue-600'} p-2 rounded mb-4`}
            >
                Loading power violation data...
            </div>
        );
    }

    if (isRacesNotFound || !races) {
        return (
            <div
                className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}
            >
                <div
                    className={`${theme === 'dark' ? 'bg-red-900 text-red-300' : 'bg-red-50 text-red-600'} p-2 rounded mb-4`}
                >
                    Issue retrieving power violation data for this race.
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div
                className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}
            >
                <div className="mb-4">
                    <h2
                        className={`${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'} text-xl font-bold mb-3`}
                    >
                        Race Track Power Usage Map
                    </h2>

                    {/* Display team and race info if available */}
                    {teamId && currentRace && (
                        <div
                            className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}
                        >
                            <p>
                                Team ID: {teamId} | Race ID: {currentRace.id}
                            </p>
                        </div>
                    )}

                    <div className="flex items-center gap-6">
                        {/* Legend indicators */}
                        <div className="flex gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-1 bg-red-500"></div>
                                <span
                                    className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}
                                >
                                    Power Usage Violation
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-1 bg-gray-600"></div>
                                <span
                                    className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}
                                >
                                    Race Track
                                </span>
                            </div>
                        </div>

                        {/* Race selection dropdown */}
                        <div className="w-64">
                            <label
                                className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mr-2`}
                            >
                                Select Race Circuit
                            </label>
                            <div className="flex flex-row w-full gap-x-2">
                                <select
                                    value={currentRace ? currentRace.id : ''}
                                    onChange={handleRaceChange}
                                    className={`block w-full rounded-md ${
                                        theme === 'dark'
                                            ? 'bg-gray-700 border-gray-600 text-white'
                                            : 'border-gray-300 text-gray-700'
                                    } shadow-sm focus:border-indigo-500 focus:ring-indigo-500`}
                                >
                                    {races.map((race, index) => (
                                        <option key={index} value={race.id}>
                                            {race.name}
                                        </option>
                                    ))}
                                </select>
                                <span
                                    className="whitespace-nowrap text-gray-500 cursor-pointer text-sm"
                                    onClick={() =>
                                        navigate(`/events/${eventId}/races/${currentRace?.id}`)
                                    }
                                >
                                    Race details
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {currentRace &&
                    (teamRaceData &&
                    teamRaceData[currentRace.id] &&
                    teamRaceData[currentRace.id].length > 0 ? (
                        <div className="rounded-lg overflow-hidden relative w-[30vw] min-w-[200px] max-w-[400px] h-[30vh] min-h-[120px]">
                            <RaceTrackVisual
                                highlights={highlights.map((h) => ({
                                    percentage: h.startPercent,
                                    time_sec: h.time_sec,
                                    power: h.power,
                                }))}
                                type={currentRace.race_type}
                                animDuration={getAnimDurationForRaceType(currentRace.race_type)}
                                hasPowerViolations={false}
                            />
                        </div>
                    ) : (
                        <div
                            className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mt-4`}
                        >
                            No data available for this race.
                        </div>
                    ))}
            </div>

            {/* Power violation summary with themed styling */}
            {highlights.length > 0 ? (
                <div
                    className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}
                >
                    <h3
                        className={`text-lg font-medium mb-3 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}
                    >
                        Power Violation Summary
                    </h3>
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                        Found {highlights.length} power violations above the {7.5}W threshold.
                    </p>
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                        Violations have been highlighted on the track map.
                    </p>
                </div>
            ) : (
                <div
                    className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}
                >
                    <h3
                        className={`text-lg font-medium mb-3 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}
                    >
                        Power Violation Summary
                    </h3>
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                        No power violations for this race.
                    </p>
                </div>
            )}
        </div>
    );
};

export default RaceEnergyMap;
