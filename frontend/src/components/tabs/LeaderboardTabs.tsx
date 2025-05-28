import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import RaceLeaderboard from '../Leaderboard/RaceLeaderboard';
import SummaryLeaderboard from '../Leaderboard/SummaryLeaderboard';
import { Race, Team, Score, ScoreSummary } from '../../types/Types';
import { useState, useEffect } from 'react';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { fetchScoresById } from '../../handlers/ScoreHandlers';
import { fetchTeamsByEventId } from '../../handlers/TeamHandlers';
import { useTheme } from '@mui/material';
import { useFetch } from '../../hooks/useFetch';
import { useScoringData } from '../../hooks/useScores';

interface LeaderboardTabsProps {
    eventId: number;
}

const LeaderboardTabs: React.FC<LeaderboardTabsProps> = ({ eventId }) => {
    const [value, setValue] = useState(0);
    const theme = useTheme();

    const {
        data: teams,
        loading: teamsLoading,
        isNotFound: isTeamsNotFound,
    } = useFetch(() => fetchTeamsByEventId(eventId), [eventId]);

    const {
        data: races,
        loading: racesLoading,
        isNotFound: isRacesNotFound,
    } = useFetch(() => fetchRacesByEventId(eventId), [eventId]);

    const { scores, scoreSummaries, scoresLoading, scoresNotFound } = useScoringData(
        races ?? [],
        teams ?? []
    );

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    if (teamsLoading || racesLoading || scoresLoading) {
        return <div className="text-gray-800 dark:text-white">Loading...</div>;
    }

    if (!races || races.length === 0) {
        return <div>No race available</div>;
    }

    if (!teams || teams.length === 0) {
        return <div>No team available</div>;
    }

    if (!scores || !scoreSummaries || Object.keys(scores).length === 0) {
        return <div>No scores available</div>;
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
                        <SummaryLeaderboard teams={teams} scoreSummary={scoreSummaries} />
                    ) : (
                        <div className="dark:text-white">Loading summary...</div>
                    )}
                </TabPanel>

                {/* Race-specific tabs */}
                {races.map((race, index) => (
                    <TabPanel key={race.id} value={value} index={index + 1}>
                        {scores[race.id] ? (
                            <RaceLeaderboard teams={teams} race={race} scores={scores[race.id]} />
                        ) : (
                            <div className="dark:text-white">Loading scores...</div>
                        )}
                    </TabPanel>
                ))}
            </Box>
        </div>
    );
};

export default LeaderboardTabs;
