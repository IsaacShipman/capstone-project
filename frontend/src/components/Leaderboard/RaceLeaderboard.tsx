import React, { useState } from 'react';
import { Team, Race, Score } from '../../types/Types';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from '@mui/material/Button';

interface RaceLeaderboardProps {
    teams: Team[];
    race: Race;
    scores: Score[];
}

const RaceLeaderboard: React.FC<RaceLeaderboardProps> = ({ teams, race, scores }) => {
    const [sortBy, setSortBy] = useState<'time' | 'energy'>('time');
    const [vehicleClassFilter, setVehicleClassFilter] = useState<'all' | 'standard' | 'open'>('all');
    const navigate = useNavigate();
    const location = useLocation();
    const isCurrentRacePage = location.pathname === `/events/${race.event_id}/races/${race.id}`;

    if (!teams || teams.length === 0) {
        return <div>No teams available</div>;
    }

    const filteredTeams = teams.filter(team =>
        vehicleClassFilter === 'all' ? true : team.vehicle_class === vehicleClassFilter
    );

    const leaderboardEntries = filteredTeams.map((team) => {
        const score = scores?.find((s) => s?.team_id === team.id);
        const raceStatusMap = parseStatusToMap(team.race_status ?? "");
        const statusCode = raceStatusMap[race.id];

        // 1 = DNF, 2 = DQ, 0 or undefined = normal status
        const isSpecialStatus = statusCode === 1 || statusCode === 2;
        const statusText = statusCode === 1 ? "DNF" : statusCode === 2 ? "DQ" : undefined;

        return {
            team,
            score,
            isDNS: !score && !isSpecialStatus,
            statusText,
            rank: 0,
        };
    });

    const sortedEntries = leaderboardEntries.sort((a, b) => {
        const getPriority = (entry: typeof a) => {
            if (entry.statusText === "DNF" || entry.statusText === "DQ") return 1;
            if (entry.isDNS) return 2;
            return 0;
        };

        const aPriority = getPriority(a);
        const bPriority = getPriority(b);

        if (aPriority !== bPriority) {
            return aPriority - bPriority;
        }

        if (aPriority === 0) {
            if (sortBy === 'time') {
                return (a.score?.total_time ?? Infinity) - (b.score?.total_time ?? Infinity);
            } else {
                return (a.score?.max_energy_consumption ?? Infinity) - (b.score?.max_energy_consumption ?? Infinity);
            }
        }

        return 0;
    });


    type RankedEntry = {
        team: Team;
        score: Score | undefined;
        isDNS: boolean;
        statusText?: string;
        rank: number | string;
    };

    const rankedEntries: RankedEntry[] = sortedEntries.map((entry, idx, arr) => {
        return { ...entry, originalIndex: idx }; // 添加原始顺序用于后续合并
    });

    const rankedOnly = rankedEntries
        .filter(entry => !entry.statusText && !entry.isDNS);

    const entriesWithRank = rankedOnly.map((entry, idx, arr) => {
        const prev = arr[idx - 1];
        const currValue = sortBy === 'time'
            ? entry.score?.total_time
            : entry.score?.max_energy_consumption;

        const prevValue = sortBy === 'time'
            ? prev?.score?.total_time
            : prev?.score?.max_energy_consumption;

        const rank =
            idx === 0
                ? 1
                : (currValue !== prevValue)
                    ? idx + 1
                    : Number((arr[idx - 1] as RankedEntry).rank) + 1;

        return { ...entry, rank };
    });

    const finalRankedEntries: RankedEntry[] = rankedEntries.map(entry => {
        const ranked = entriesWithRank.find(e => e.team.id === entry.team.id);
        return ranked ? ranked : { ...entry, rank: '-' };
    });


    function parseStatusToMap(statusString: string): Record<number, number> {
        const map: Record<number, number> = {};
        if (!statusString) return map;

        statusString.split(",").forEach(entry => {
            const parts = entry.split(":");
            if (parts.length !== 2) return;

            const raceId = parseInt(parts[0]?.trim(), 10);
            const status = parseInt(parts[1]?.trim(), 10);

            if (!isNaN(raceId) && !isNaN(status)) {
                map[raceId] = status;
            }
        });

        return map;
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">
                        Race type: {race.race_type.charAt(0).toUpperCase() + race.race_type.slice(1)}
                    </h1>
                    {!isCurrentRacePage && (
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            className="flex-1 rounded-md font-bold text-lg max-w-[150px]"
                            sx={{ alignSelf: 'right' }}
                            onClick={() => navigate(`/events/${race.event_id}/races/${race.id}`)}
                        >
                            View Details
                        </Button>
                    )}
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        className="flex-1 rounded-md font-bold text-lg max-w-[250px]"
                        sx={{ alignSelf: 'right' }}
                        onClick={() =>
                            setVehicleClassFilter(prev =>
                                prev === 'standard' ? 'open' : prev === 'open' ? 'all' : 'standard'
                            )
                        }
                    >
                        Vehicle Class: {vehicleClassFilter === 'all' ? 'All' : vehicleClassFilter === 'standard' ? 'Standard' : 'Open'}
                    </Button>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'time' | 'energy')}
                        className="border border-gray-300 dark:border-gray-600 dark:bg-[#2e2e2e] dark:text-white rounded px-2 py-1 text-sm"
                    >
                        <option value="time">Sort by Time</option>
                        <option value="energy">Sort by Energy Used</option>
                    </select>
                </div>
            </div>

            <table className="w-full border-collapse text-sm">
                <thead>
                    <tr className="bg-gray-100 dark:bg-[#1f1f1f] text-gray-600 dark:text-gray-300 font-bold text-2xl">
                        <th className="border px-4 py-2 text-left dark:border-gray-600">Rank</th>
                        <th className="border px-4 py-2 text-left dark:border-gray-600">Team</th>
                        <th className="border px-4 py-2 text-left dark:border-gray-600">Vehicle Class</th>
                        <th
                            className={`border px-4 py-2 text-left dark:border-gray-600 cursor-pointer hover:bg-[#b1d4f3] dark:hover:bg-[#003f7f] transition-colors ${sortBy === 'time' ? 'bg-[#125ea9] text-white font-bold' : ''}`}
                            onClick={() => setSortBy('time')}
                        >
                            Min Time (s)
                        </th>
                        <th
                            className={`border px-4 py-2 text-left dark:border-gray-600 cursor-pointer hover:bg-[#b1d4f3] dark:hover:bg-[#003f7f] transition-colors ${sortBy === 'energy' ? 'bg-[#125ea9] text-white font-bold' : ''}`}
                            onClick={() => setSortBy('energy')}
                        >
                            Min Energy (J)
                        </th>
                        <th className="border px-4 py-2 text-left dark:border-gray-600">Max Power (W)</th>
                    </tr>
                </thead>
                <tbody>
                    {finalRankedEntries.map((entry) => {
                        const maxPower = entry.score?.max_power ?? NaN;
                        const isHighPower = !entry.isDNS && maxPower > 30;
                        return (
                            <tr
                                key={entry.team.id}
                                onClick={() =>
                                    navigate(`/events/${entry.team.event_id}/teams/${entry.team.id}?race_id=${race.id}`)
                                }
                                className={`
        hover:bg-gray-100 dark:hover:bg-[#333]
        cursor-pointer font-semibold text-lg
        ${entry.statusText === 'DNF' || entry.statusText === 'DQ'
                                        ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                                        : entry.isDNS
                                            ? 'text-gray-400 dark:text-gray-500'
                                            : 'dark:text-white'
                                    }
    `}
                            >
                                <td className="border px-4 py-2 dark:border-gray-600">{entry.rank}</td>
                                <td className="border px-4 py-2 dark:border-gray-600">{entry.team.name}</td>
                                <td className="border px-4 py-2 dark:border-gray-600">{entry.team.vehicle_class}</td>
                                <td className="border px-4 py-2 dark:border-gray-600">
                                    {entry.statusText ?? (entry.isDNS ? 'DNS' : entry.score?.total_time)}
                                </td>
                                <td className="border px-4 py-2 dark:border-gray-600">
                                    {entry.statusText ?? (entry.isDNS ? 'DNS' : entry.score?.max_energy_consumption?.toFixed(2))}
                                </td>
                                <td className={`border px-4 py-2 dark:border-gray-600 ${isHighPower ? 'bg-red-100 dark:bg-red-900 font-bold text-red-600' : ''}`}>
                                    {entry.statusText ?? (entry.score?.max_power?.toFixed(2) ?? 'DNS')}
                                </td>

                            </tr>
                        );
                    })}
                </tbody>

            </table>
        </div>
    );
};

export default RaceLeaderboard;