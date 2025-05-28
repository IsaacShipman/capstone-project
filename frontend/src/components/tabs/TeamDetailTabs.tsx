import React, { use, useState, useEffect } from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import TeamSummary from '../TeamDetails/TeamSummary';
import TeamRaceDataTabs from './TeamRaceDataTabs';
import { Team, TeamRaceData, Race, Score } from '../../types/Types';
import { useTheme } from '@mui/material';
import RaceEnergyMap from './RaceEnergyMap';
import TeamDetail from './TeamDetail';
import ResultsTabs from './ResultsTabs';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { fetchTeams } from '../../handlers/TeamHandlers';
import { calculateScoreForRace } from '../../handlers/ScoreHandlers';

interface TeamDetailTabsProps {
    eventId: number;
    teamData: Team | undefined;
    teamRaceData: Record<number, TeamRaceData[] | null>;
}

const TeamDetailTabs: React.FC<TeamDetailTabsProps> = ({ eventId, teamData, teamRaceData }) => {
    const [value, setValue] = useState(0);
    const [teams, setTeams] = useState<Team[]>([]);
    const [races, setRaces] = useState<Race[]>([]);
    const [scores, setScores] = useState<Score[]>([]);
    const [totalScore, setTotalScore] = useState<number>(0);
    const theme = useTheme();

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    useEffect(() => {
        setValue(0);
    }, [teamData?.id]);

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
        const getScore = async () => {
            if (!teamData || !teamRaceData) return;
            let total = 0;
            const scores: Score[] = [];
            for (const race of races) {
                const temp = await calculateScoreForRace(teams, race);
                if (temp && temp.length > 0) {
                    const teamScore = temp.find((s) => s.team_id === teamData.id);
                    if (teamScore && teamScore.score !== undefined) {
                        scores[race.id] = teamScore;
                        total += teamScore.score;
                    } else {
                        // Create a default score if not found
                        scores[race.id] = ({
                            team_id: teamData.id,
                            race_id: race.id,
                            max_energy_consumption: 0,
                            total_time: 0,
                            max_power: 0,
                            score: 0,
                        });
                    }
                }
                setScores(scores);
                setTotalScore(total);
            }

        }
        getScore();
    }, [teams]);



    if (!teamData || !teamRaceData) {
        return (
            <div className="flex flex-col gap-4">
                <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
            </div>
        );
    }

    function getRaceTime(raceData: TeamRaceData[]): number {
        const times = raceData.map((d) => new Date(d.time).getTime() / 1000);
        return times[times.length - 1] - times[0];
    }

    function getBestRaceTime(teamRaceData: Record<number, TeamRaceData[] | null>): number {
        let bestTime = Number.MAX_VALUE;
        // Go through all race data and find the best time
        Object.values(teamRaceData).forEach((raceData) => {
            if (!raceData || raceData.length === 0) return 0;
            const raceTime = getRaceTime(raceData);
            if (raceTime < bestTime) {
                bestTime = raceTime;
            }
        });
        if (bestTime === Number.MAX_VALUE) {
            return 0;
        }
        return bestTime;
    }

    return (
        <div
            className="rounded-xl p-2 shadow-md h-[85dvh] overflow-hidden"
            style={{
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
            }}
        >
            <Box sx={{ width: '100%' }}>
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
                        <Tab label="Summary" />
                        <Tab label="Results" />
                        <Tab label="Team Details" />
                        <Tab label="Power Usage" />
                    </Tabs>
                </Box>
                <TabPanel value={value} index={0}>
                    <div
                        className="px-2"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                        }}
                    >
                        <TeamSummary
                            team={teamData}
                            totalRaces={Object.values(teamRaceData).length}
                            averageEfficiency={1}
                            bestRaceTime={getBestRaceTime(teamRaceData)}
                            totalScore={totalScore}
                            teamRaceData={Object.values(teamRaceData).flat().filter((data): data is TeamRaceData => data !== null)}
                        />
                        <TeamRaceDataTabs
                            team={teamData}
                            eventId={eventId}
                            teamRaceData={teamRaceData}
                            scores={scores}
                        />
                    </div>
                </TabPanel>
                <TabPanel value={value} index={1}>
                    <div
                        className="overflow-y-auto h-[70dvh] px-2 list-scroll-container"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                        }}
                    >
                    </div>
                </TabPanel>
                <TabPanel value={value} index={2}>
                    <TeamDetail
                        team={teamData}
                        onTeamUpdate={(updatedTeam) => {

                        }}
                    />
                </TabPanel>
                <TabPanel value={value} index={3}>
                    <RaceEnergyMap
                        teamId={teamData.id.toString()}
                        eventId={eventId}
                    />
                </TabPanel>

            </Box>
        </div>
    );
};

export default TeamDetailTabs;

