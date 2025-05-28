import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from '../tabs/TabPanel';
import { useState, useEffect } from 'react';
import { Race, Team, TeamRaceData, Score } from '../../types/Types';
import RaceDetailsDashboard from './RaceDetailsDashboard';
import RaceLeaderboard from '../Leaderboard/RaceLeaderboard';
import { fetchScoresById } from '../../handlers/ScoreHandlers';
import { useTheme } from '@mui/material';
import { useFetch } from '../../hooks/useFetch';
import TeamsView from '../ListView/TeamsView';

interface RaceDetailTabsProps {
    raceData: Race;
    teamData: Team[] | undefined;
}

const RaceDetailTabs: React.FC<RaceDetailTabsProps> = ({ raceData, teamData }) => {
    const [value, setValue] = useState(0);
    const [scores, setScores] = useState<Score[]>([]);
    const theme = useTheme();

    const handleChange = (newValue: number) => {
        setValue(newValue);
    };

    useEffect(() => {
        const getScores = async () => {
            if (!teamData || teamData.length === 0) {
                return;
            }
            const promises = teamData.map((team) => fetchScoresById(team.id, raceData.id));
            const results = await Promise.all(promises);
            const flatScores: Score[] = results.flat();
            setScores(flatScores);
        };

        getScores();
    }, [raceData.id, teamData]);

    if (!teamData) {
        return (
            <div className="flex flex-col gap-4">
                <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">Loading...</h1>
            </div>
        );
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
                        onChange={(_e, newValue) => handleChange(newValue)}
                        sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            '.MuiTab-root': {
                                textTransform: 'none',
                                color: theme.palette.text.primary,
                                fontWeight: 'bold',
                                fontSize: '1.2rem',
                                '&.Mui-selected': {
                                    color: theme.palette.primary.main,
                                },
                            },
                            '.MuiTabs-flexContainer': {
                                gap: '30px',
                            },
                        }}
                    >
                        <Tab label="Dashboard" />
                        <Tab label="Leaderboard" />
                        <Tab label="Team Details" />
                    </Tabs>
                </Box>
                <TabPanel value={value} index={0}>
                    <div
                        className="overflow-y-auto h-[70dvh] px-2 list-scroll-container"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                        }}
                    >
                        <RaceDetailsDashboard raceData={raceData} />
                    </div>
                </TabPanel>
                <TabPanel value={value} index={1}>
                    <RaceLeaderboard teams={teamData} race={raceData} scores={scores} />
                </TabPanel>
                <TabPanel value={value} index={2}>
                    <h1 className="font-bold text-lg ml-2 mb-2 dark:text-white">
                        Participating Teams
                    </h1>
                    <TeamsView items={teamData} />
                </TabPanel>
            </Box>
        </div>
    );
};

export default RaceDetailTabs;
