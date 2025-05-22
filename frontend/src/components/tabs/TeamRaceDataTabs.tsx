import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import { Race, Team, TeamRaceData } from '../../types/Types';
import TeamRaceChart from '../TeamDetails/TeamRaceChart';
import { useState, useEffect } from 'react';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { useTheme } from '@mui/material';

interface TeamRaceDataTabsProps {
    team: Team | undefined;
    eventId: number;
    teamRaceData: Record<number, TeamRaceData[] | null>;
}

const TeamRaceDataTabs: React.FC<TeamRaceDataTabsProps> = ({ team, eventId, teamRaceData }) => {
    const theme = useTheme();
    const [value, setValue] = useState(0);
    const [races, setRaces] = useState<Race[]>([]);

    useEffect(() => {
        const getRaces = async () => {
            if (!team) return;
            const races = await fetchRacesByEventId(eventId);
            setRaces(races);
        };

        getRaces();
    }, []);

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    if (!team || !teamRaceData) {
        return (
            <div className="flex flex-col gap-4">
                <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">Loading...</h1>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-1 rounded-lg text-[#7b7e81] dark:text-white p-4 mt-4">
            <Box sx={{ width: '100%', overflowX: 'hidden' }}>
                <Box>
                    <Tabs
                        value={value}
                        onChange={handleChange}
                        variant="scrollable"
                        scrollButtons="auto"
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
                        {races.map((race, index) => {
                            if (race.event_id != eventId) {
                                return null;
                            }
                            return <Tab key={index} label={race.name} />;
                        })}
                    </Tabs>
                </Box>
                {races.map((race, index) => {
                    return (
                        <TabPanel value={value} index={index}>
                            <TeamRaceChart
                                race={race}
                                teamRaceData={teamRaceData[race.id] ?? null}
                            ></TeamRaceChart>
                        </TabPanel>
                    );
                })}
            </Box>
        </div>
    );
};

export default TeamRaceDataTabs;
