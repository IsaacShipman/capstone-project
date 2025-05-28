import React, { useEffect, useState, useMemo } from 'react';
import { Team, ScoreSummary } from '../../types/Types';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';

interface SummaryLeaderboardProps {
    teams: Team[];
    scoreSummary: ScoreSummary[];
}

const SummaryLeaderboard: React.FC<SummaryLeaderboardProps> = ({ teams, scoreSummary }) => {
    const [sortBy, setSortBy] = useState<'time' | 'energy' | "score">('score');
    const [rankedEntries, setRankedEntries] = useState<RankedEntry[]>([]);
    const [vehicleClassFilter, setVehicleClassFilter] = useState<'all' | 'standard' | 'open'>('all');
    const navigate = useNavigate();

    // const leaderboardEntries = teams.map(team => {
    //     const summary = scoreSummary.find(s => s.team_id === team.id);
    //     const isDNS =
    //         !summary ||
    //         !isFinite(summary.min_time) ||
    //         !isFinite(summary.min_energy_consumption) ||
    //         !isFinite(summary.score);

    //     return {
    //         team,
    //         summary,
    //         isDNS,
    //     };
    // });

    const filteredTeams = useMemo(() => {
        return teams.filter(team =>
            vehicleClassFilter === 'all' ? true : team.vehicle_class === vehicleClassFilter
        );
    }, [teams, vehicleClassFilter]);

    // const sortedEntries = leaderboardEntries.sort((a, b) => {
    //     if (a.isDNS && !b.isDNS) return 1;
    //     if (!a.isDNS && b.isDNS) return -1;
    //     if (a.isDNS && b.isDNS) return 0;

    //     if (sortBy === 'time') {
    //         return a.summary!.min_time - b.summary!.min_time;
    //     } else if (sortBy === 'energy') {
    //         return a.summary!.min_energy_consumption - b.summary!.min_energy_consumption;
    //     } else {
    //         return b.summary!.score - a.summary!.score;
    //     }
    // });

    type RankedEntry = {
        team: Team;
        summary?: ScoreSummary;
        isDNS: boolean;
        rank: number | string;
    };

    useEffect(() => {
        const newRankedEntries: RankedEntry[] = filteredTeams.map(team => {
            const summary = scoreSummary.find(s => s.team_id === team.id);
            const isDNS =
                !summary ||
                !isFinite(summary.min_time) ||
                !isFinite(summary.min_energy_consumption) ||
                !isFinite(summary.score);

            return {
                team,
                summary,
                isDNS,
                rank: '-', // default
            };
        }).sort((a, b) => {
            if (a.isDNS && !b.isDNS) return 1;
            if (!a.isDNS && b.isDNS) return -1;
            if (a.isDNS && b.isDNS) return 0;

            if (sortBy === 'time') {
                return a.summary!.min_time - b.summary!.min_time;
            } else if (sortBy === 'energy') {
                return a.summary!.min_energy_consumption - b.summary!.min_energy_consumption;
            } else {
                return b.summary!.score - a.summary!.score;
            }
        });

        let lastValue: number | undefined = undefined;
        let lastRank: number = 0;
        let visibleRank = 1;

        for (let i = 0; i < newRankedEntries.length; i++) {
            const entry = newRankedEntries[i];
            if (entry.isDNS) continue;

            const currentValue =
                sortBy === 'time' ? entry.summary!.min_time :
                    sortBy === 'energy' ? entry.summary!.min_energy_consumption :
                        entry.summary!.score;

            if (lastValue === undefined || currentValue !== lastValue) {
                lastRank = visibleRank;
                lastValue = currentValue;
            }

            entry.rank = lastRank;
            visibleRank++;
        }

        setRankedEntries(newRankedEntries);
    }, [filteredTeams, scoreSummary, sortBy]);


    if (!teams || teams.length === 0) {
        return <div>No teams available</div>;
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">Overall Summary</h1>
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
                        onChange={(e) => setSortBy(e.target.value as 'time' | 'energy' | 'score')}
                        className="border border-gray-300 dark:border-gray-600 dark:bg-[#2e2e2e] dark:text-white rounded px-2 py-1 text-sm"
                    >
                        <option value="time">Sort by Time</option>
                        <option value="energy">Sort by Energy Used</option>
                        <option value="score">Sort by Total Score</option>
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
                        <th
                            className={`border px-4 py-2 text-left dark:border-gray-600 cursor-pointer hover:bg-[#b1d4f3] dark:hover:bg-[#003f7f] transition-colors ${sortBy === 'score' ? 'bg-[#125ea9] text-white font-bold' : ''}`}
                            onClick={() => setSortBy('score')}
                        >
                            Total Score
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rankedEntries.map((entry, idx) => (
                        <tr
                            key={entry.team?.id ?? idx}
                            onClick={() => entry.team && navigate(`/events/${entry.team.event_id}/teams/${entry.team.id}`)}
                            className={`hover:bg-gray-100 dark:hover:bg-[#333] cursor-pointer font-semibold text-lg ${entry.isDNS ? 'text-gray-400 dark:text-gray-500' : 'dark:text-white'
                                }`}
                        >
                            <td className="border px-4 py-2 dark:border-gray-600">{entry.rank}</td>
                            <td className="border px-4 py-2 dark:border-gray-600">{entry.team?.name ?? 'Unknown Team'}</td>
                            <td className="border px-4 py-2 dark:border-gray-600">{entry.team?.vehicle_class ?? '-'}</td>
                            <td className="border px-4 py-2 dark:border-gray-600">
                                {!entry.summary || !isFinite(entry.summary.min_time)
                                    ? 'DNS'
                                    : entry.summary.min_time.toFixed(2)}
                            </td>
                            <td className="border px-4 py-2 dark:border-gray-600">
                                {!entry.summary || !isFinite(entry.summary.min_energy_consumption)
                                    ? 'DNS'
                                    : entry.summary.min_energy_consumption.toFixed(2)}
                            </td>
                            <td className="border px-4 py-2 dark:border-gray-600">
                                {!entry.summary || !isFinite(entry.summary.score)
                                    ? 'DNS'
                                    : entry.summary.score.toFixed(1)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SummaryLeaderboard;
