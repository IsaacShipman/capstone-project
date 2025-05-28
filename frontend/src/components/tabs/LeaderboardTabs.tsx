import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import RaceLeaderboard from '../Leaderboard/RaceLeaderboard';
import SummaryLeaderboard from '../Leaderboard/SummaryLeaderboard';
import { Race, Team, Score, ScoreSummary } from '../../types/Types';
import { useState, useEffect, use } from 'react';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { fetchScoresById, calculateScoreForRace } from '../../handlers/ScoreHandlers';
import { fetchTeams } from '../../handlers/TeamHandlers';
import { useTheme } from '@mui/material';

interface LeaderboardTabsProps {
    eventId: number;
}

const LeaderboardTabs: React.FC<LeaderboardTabsProps> = ({ eventId }) => {
    const [value, setValue] = useState(0);
    const [teams, setTeams] = useState<Team[]>([]);
    const [races, setRaces] = useState<Race[]>([]);
    const [scores, setScores] = useState<Record<number, Score[]>>({});  // key: raceId, value: all teams' data
    const [scoreSummaries, setScoreSummaries] = useState<ScoreSummary[]>([]);
    const theme = useTheme();

    useEffect(() => {
        const getRaces = async () => {
            const races = await fetchRacesByEventId(eventId);
            setRaces(races);
        };

        const loadTeams = async () => {
            try {
                const fetchedTeams = await fetchTeams(Number(eventId));
                setTeams(fetchedTeams);
            } catch (error) {
                console.error('Failed to fetch teams:', error);
            }
        };

        loadTeams();
        getRaces();
    }, [eventId]);

    useEffect(() => {
        const getScoresData = async () => {
            const scoresData: Record<number, Score[]> = {};
            const summaryMap: Record<number, ScoreSummary> = {};

            // Fetch scores
            for (const race of races) {
                // const promises = teams.map(team => fetchScoresById(team.id, race.id).then(res => res ?? []));
                // const results = await Promise.all(promises);
                // const allScores = results.flat().filter(score => score !== null && score !== undefined);

                const promises = calculateScoreForRace(teams, race);
                const raceScores = await promises;

                scoresData[race.id] = raceScores;
                raceScores.forEach(teamScore => {
                    if (!summaryMap[teamScore.team_id]) {
                        summaryMap[teamScore.team_id] = {
                            team_id: teamScore.team_id,
                            score: 0,
                            min_time: Infinity,
                            min_energy_consumption: Infinity,
                        };
                    }
                    summaryMap[teamScore.team_id].score += teamScore.score ?? 0;
                    summaryMap[teamScore.team_id].min_time = Math.min(summaryMap[teamScore.team_id].min_time, teamScore.total_time);
                    summaryMap[teamScore.team_id].min_energy_consumption = Math.min(
                        summaryMap[teamScore.team_id].min_energy_consumption,
                        teamScore.max_energy_consumption
                    );
                });
            }
            setScores(scoresData);
            setScoreSummaries(Object.values(summaryMap));
        }

        getScoresData();
    }, [races, teams]);

    // useEffect(() => {
    //     const getScoresData = async () => {
    //         const scoresData: Record<number, Score[]> = {};
    //         const summaryMap: Record<number, ScoreSummary> = {};

    //         for (const race of races) {
    //             const promises = teams.map(team => fetchScoresById(team.id, race.id).then(res => res ?? []));
    //             const results = await Promise.all(promises);
    //             const allScores = results.flat().filter(score => score !== null && score !== undefined);

    //             // Calculate max and min time
    //             let maxTime = 0;
    //             let minTime = Number.MAX_VALUE;
    //             let maxEnergyConsumption = 0;
    //             let minEnergyConsumption = Number.MAX_VALUE;
    //             allScores.forEach(score => {
    //                 if (score.total_time > maxTime) maxTime = score.total_time;
    //                 if (score.total_time < minTime) minTime = score.total_time;
    //                 if (score.max_energy_consumption < minEnergyConsumption) {
    //                     minEnergyConsumption = score.max_energy_consumption;
    //                 }
    //                 if (score.max_energy_consumption > maxEnergyConsumption) {
    //                     maxEnergyConsumption = score.max_energy_consumption;
    //                 }
    //             });

    //             const scored: Score[] = [];

    //             for (const team of teams) {
    //                 const teamScore = allScores.find(s => s.team_id === team.id);
    //                 if (!teamScore) {
    //                     // DNS
    //                     if (!summaryMap[team.id]) {
    //                         summaryMap[team.id] = {
    //                             team_id: team.id,
    //                             score: 0,
    //                             min_time: Infinity,
    //                             min_energy_consumption: Infinity,
    //                         };
    //                     }
    //                     continue;
    //                 }

    //                 // Score calculation
    //                 let timeScore = 0;
    //                     if (maxTime !== minTime) {
    //                         timeScore = ((maxTime - teamScore.total_time) / (maxTime - minTime)) * 75 + 25;
    //                     } else {
    //                         timeScore = 100;
    //                     }
    //                 if (race.race_type === "endurance") {
    //                     if (maxEnergyConsumption !== minEnergyConsumption) {
    //                         timeScore += ((maxEnergyConsumption - teamScore.max_energy_consumption) / (maxEnergyConsumption - minEnergyConsumption)) * 75 + 25;
    //                     } else {
    //                         timeScore += 100;
    //                     }
    //                 }

    //                 // Add to summary
    //                 if (summaryMap[team.id]) {
    //                     summaryMap[team.id].score += timeScore;
    //                     summaryMap[team.id].min_time = Math.min(summaryMap[team.id].min_time, teamScore.total_time);
    //                     summaryMap[team.id].min_energy_consumption = Math.min(
    //                         summaryMap[team.id].min_energy_consumption,
    //                         teamScore.max_energy_consumption
    //                     );
    //                 } else {
    //                     summaryMap[team.id] = {
    //                         team_id: team.id,
    //                         score: timeScore,
    //                         min_time: teamScore.total_time,
    //                         min_energy_consumption: teamScore.max_energy_consumption,
    //                     };
    //                 }

    //                 scored.push({ ...teamScore, timeScore });
    //             }

    //             scoresData[race.id] = scored;
    //         }

    //         setScores(scoresData);
    //         setScoreSummaries(Object.values(summaryMap));
    //     };

    //     if (races.length > 0 && teams.length > 0) {
    //         getScoresData();
    //     }
    // }, [races, teams]);




    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    if (!races || races.length === 0) {
        return <div>No race available</div>;
    }

    return (
        <div
            className="rounded-xl p-2 shadow-md h-[85dvh] overflow-hidden"
            style={{
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
            }}
        >
            <Box sx={{ width: '100%', overflowX: 'hidden' }}>
                <Box>
                    <Tabs
                        value={value}
                        onChange={handleChange}
                        sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            '.MuiTab-root': {
                                textTransform: 'none',
                                color: theme.palette.text.primary,
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                '&.Mui-selected': {
                                    color: theme.palette.primary.main,
                                },
                            },
                            '.MuiTabs-flexContainer': {
                                gap: '20px',
                            },
                        }}
                    >
                        <Tab key="summary" label="Summary" />
                        {races.map((race) => (
                            <Tab key={race.id} label={race.name} />
                        ))}
                    </Tabs>
                </Box>

                {/* Summary tab */}
                <TabPanel value={value} index={0}>
                    {teams.length > 0 && scoreSummaries.length > 0 ? (
                        <SummaryLeaderboard
                            teams={teams}
                            scoreSummary={scoreSummaries}
                        />
                    ) : (
                        <div className="dark:text-white">Loading summary...</div>
                    )}
                </TabPanel>

                {/* Race-specific tabs */}
                {races.map((race, index) => (
                    <TabPanel key={race.id} value={value} index={index + 1}>
                        {scores[race.id] ? (
                            <RaceLeaderboard
                                teams={teams}
                                race={race}
                                scores={scores[race.id]}
                            />
                        ) : (
                            <div className="dark:text-white">Loading scores...</div>
                        )}
                    </TabPanel>
                ))}
            </Box>
        </div>
    );
}

export default LeaderboardTabs;
