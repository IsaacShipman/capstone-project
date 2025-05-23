import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useThemeMode } from '../../contexts/ThemeContext';
import RaceTrackVisual from '../RaceDetails/RaceTrackVisual';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { Race } from '../../types/Types';

interface Highlight {
    startPercent: number;
    endPercent: number;
}

interface PowerViolation {
    time_sec: number;
    power: number;
    position_percent: number;
}

interface RaceEnergyMapProps {
    teamId: string;
    eventId: number;
}

const RaceEnergyMap: React.FC<RaceEnergyMapProps> = ({ teamId, eventId }) => {
    const { theme } = useThemeMode();
    const [races, setRaces] = useState<Race[]>([]);
    const [currentRace, setCurrentRace] = useState<Race>();
    const [highlights, setHighlights] = useState<Highlight[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [powerViolations, setPowerViolations] = useState<PowerViolation[]>([]);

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
        const fetchRaces = async () => {
            try {
                const response = await fetchRacesByEventId(eventId);
                if (response && response.length > 0) {
                    setCurrentRace(response[0]);
                } else {
                    setCurrentRace(undefined);
                }
                setRaces(response);
            } catch (error) {
                console.error("Error fetching races:", error);
            }
        };

        fetchRaces();
    }, [eventId]);

    useEffect(() => {
        setHighlights([]);
        if (!teamId || !currentRace) {
            return;
        }
        const fetchPowerViolations = async () => {
            setLoading(true);
            setError(null);
            try {
                // Use the currentRace directly from state
                const response = await axios.get(`/power-violations/${teamId}/${currentRace.id}`);
                setPowerViolations(response.data);

                // Convert violations to highlights
                const violationHighlights = processViolationsToHighlights(response.data);

                // Only set highlights if there are violations
                if (violationHighlights.length > 0) {
                    if (JSON.stringify(violationHighlights) !== JSON.stringify(highlights)) {
                        setHighlights(violationHighlights);
                    }
                } else {
                    // No highlights when no violations
                    setHighlights([]);
                }
            } catch (err) {
                console.error("Error fetching power violations:", err);
                setError("Failed to load power violation data");
            } finally {
                setLoading(false);
            }
        };

        fetchPowerViolations();
    }, [teamId, currentRace?.id]);


    const processViolationsToHighlights = (violations: PowerViolation[]): Highlight[] => {
        if (!violations || violations.length === 0) {
            return [];
        }

        // Sort violations by position
        const sortedViolations = [...violations].sort((a, b) =>
            a.position_percent - b.position_percent
        );

        // Merge nearby violations into segments
        const mergedHighlights: Highlight[] = [];
        let currentHighlight: Highlight | null = null;

        sortedViolations.forEach(violation => {
            const startPercent = Math.max(0, violation.position_percent - 0.5);
            const endPercent = Math.min(100, violation.position_percent + 0.5);

            if (!currentHighlight) {
                currentHighlight = {
                    startPercent,
                    endPercent,
                };
            } else if (startPercent <= currentHighlight.endPercent + 1) {
                // If this violation is close to the current highlight, extend it
                currentHighlight.endPercent = Math.max(currentHighlight.endPercent, endPercent);
                // Update label as needed
            } else {
                // This violation is far from the previous one, create a new segment
                mergedHighlights.push(currentHighlight);
                currentHighlight = {
                    startPercent,
                    endPercent,
                };
            }
        });

        // Add the last segment
        if (currentHighlight) {
            mergedHighlights.push(currentHighlight);
        }

        return mergedHighlights;
    };


    // Handle race selection change
    const handleRaceChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setHighlights([]);
        const selectedRace = races.find(race => race.id === Number(event.target.value));
        if (selectedRace?.id !== currentRace?.id) {
            setCurrentRace(selectedRace);
        }
    };

    return (
        <div className="space-y-6">
            <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}>
                <div className="mb-4">
                    <h2 className={`${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'} text-xl font-bold mb-3`}>
                        Race Track Power Usage Map
                    </h2>

                    {/* Display team and race info if available */}
                    {teamId && currentRace && (
                        <div className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                            <p>Team ID: {teamId} | Race ID: {currentRace.id}</p>
                        </div>
                    )}

                    {/* Loading state */}
                    {loading && (
                        <div className={`${theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-50 text-blue-600'} p-2 rounded mb-4`}>
                            Loading power violation data...
                        </div>
                    )}

                    {/* Error state */}
                    {error && (
                        <div className={`${theme === 'dark' ? 'bg-red-900 text-red-300' : 'bg-red-50 text-red-600'} p-2 rounded mb-4`}>
                            Error: {error}
                        </div>
                    )}

                    <div className="flex items-center gap-6">
                        {/* Legend indicators */}
                        <div className="flex gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-1 bg-red-500"></div>
                                <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Power Usage Violation
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-1 bg-gray-600"></div>
                                <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Race Track
                                </span>
                            </div>
                        </div>

                        {/* Race selection dropdown */}
                        <div className="w-64">
                            <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mr-2`}>
                                Select Race Circuit
                            </label>
                            <select
                                value={currentRace ? currentRace.id : ''}
                                onChange={handleRaceChange}
                                className={`block w-full rounded-md ${theme === 'dark'
                                    ? 'bg-gray-700 border-gray-600 text-white'
                                    : 'border-gray-300 text-gray-700'
                                    } shadow-sm focus:border-indigo-500 focus:ring-indigo-500`}
                            >
                                {races.map((race, index) => (
                                    <option key={index} value={race.id}>{race.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {currentRace && !loading && (
                    <div className='rounded-lg overflow-hidden relative w-[30vw] min-w-[200px] max-w-[400px] h-[30vh] min-h-[120px]'>
                        <RaceTrackVisual highlights={highlights.map((h) => ({ percentage: h.startPercent }))} type={currentRace.race_type} animDuration={getAnimDurationForRaceType(currentRace.race_type)} />
                    </div>
                )}
            </div>

            {/* Power violation summary with themed styling */}
            {highlights.length > 0 ? (
                <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}>
                    <h3 className={`text-lg font-medium mb-3 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>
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
                <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow`}>
                    <h3 className={`text-lg font-medium mb-3 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>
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
