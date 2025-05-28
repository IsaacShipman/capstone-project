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
import { fetchTeams, fetchTeamsByEventId } from '../../handlers/TeamHandlers';
import { useTheme } from '@mui/material';
import { useFetch } from '../../hooks/useFetch';
import { useScoringData } from '../../hooks/useScores';
import Loading from '../Responses/Loading';

interface LeaderboardTabsProps {
    eventId: number;
}

const LeaderboardTabs: React.FC<LeaderboardTabsProps> = ({ eventId }) => {
    const [value, setValue] = useState(0);
    const theme = useTheme();

    const {
        data: races,
        loading: racesLoading,
        isNotFound: isRacesNotFound,
    } = useFetch(() => fetchRacesByEventId(eventId), [eventId]);
    const {
        data: teams,
        loading: teamsLoading,
        isNotFound: isTeamsNotFound,
    } = useFetch(() => fetchTeamsByEventId(Number(eventId)), [eventId]);
    const { scores, scoreSummaries, scoresLoading, scoresNotFound } = useScoringData(
        races ?? [],
        teams ?? []
    );

    const handleChange = (_: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    if (teamsLoading || racesLoading || scoresLoading) {
        return <Loading />;
    }

    if (!races || races.length === 0) {
        return <div className="text-gray-800 dark:text-white">No races available</div>;
    }

    if (!teams || teams.length === 0) {
        return <div className="text-gray-800 dark:text-white">No teams available</div>;
    }

    if (!scores || !scoreSummaries || Object.keys(scores).length === 0) {
        return <div className="text-gray-800 dark:text-white">No scores available</div>;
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
                    <SummaryLeaderboard teams={teams} scoreSummary={scoreSummaries} />
                </TabPanel>

                {/* Race-specific tabs */}
                {races.map((race, index) => (
                    <TabPanel key={race.id} value={value} index={index + 1}>
                        <RaceLeaderboard teams={teams} race={race} scores={scores[race.id]} />
                    </TabPanel>
                ))}
            </Box>
        </div>
    );
};

export default LeaderboardTabs;
