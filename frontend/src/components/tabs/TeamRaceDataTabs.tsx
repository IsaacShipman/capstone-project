import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import { Race, Team, TeamRaceData } from '../../types/Types';
import TeamRaceChart from '../TeamDetails/TeamRaceChart';
import { useState, useEffect } from 'react';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';

interface TeamRaceDataTabsProps {
    team: Team | undefined;
    eventId: number;
    teamRaceData: Record<number, TeamRaceData[] | null>;
}

const TeamRaceDataTabs: React.FC<TeamRaceDataTabsProps> = ({ team, eventId, teamRaceData }) => {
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
                <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-1 border-2 border-[#F3F3F3] rounded-lg text-[#7b7e81] p-4 mt-4">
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
                            maxWidth: '100%',
                            '.MuiTab-root': {
                                textTransform: 'none',
                                color: '#2C3E50',
                                fontWeight: 'bold',
                                fontSize: '1.2rem',
                                '&.Mui-selected': {
                                    color: '#1976d2',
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
                                    teamId={team?.id}
                                ></TeamRaceChart>
                        </TabPanel>
                    );
                })}
            </Box>
        </div>
    );
};

export default TeamRaceDataTabs;
