import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import { Race, Team, TeamRaceData } from '../../types/Types';
import TeamRaceChart from '../TeamDetails/TeamRaceChart';
import { useState, useEffect } from 'react';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { useTheme } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';

interface TeamRaceDataTabsProps {
    team: Team;
    eventId: number;
    teamRaceData: Record<number, TeamRaceData[] | null>;
}

const TeamRaceDataTabs: React.FC<TeamRaceDataTabsProps> = ({ team, eventId, teamRaceData }) => {
    const theme = useTheme();
    const [value, setValue] = useState(0);
    const [searchParams] = useSearchParams();

    const {
        data: races,
        loading: racesLoading,
        isNotFound: isRacesNotFound,
    } = useFetch(() => fetchRacesByEventId(eventId), [eventId]);

    useEffect(() => {
        const getSelectedRace = async () => {
            const raceIdFromQuery = searchParams.get('race_id');
            const raceId = raceIdFromQuery ? parseInt(raceIdFromQuery) : null;

            if (races && raceId !== null && !isNaN(raceId)) {
                const index = races.findIndex((r: { id: number }) => r.id === raceId);
                if (index !== -1) {
                    setValue(index);
                }
            }
        };

        getSelectedRace();
    }, []);

    const handleChange = (_: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    if (racesLoading) {
        return (
            <div className="flex flex-col gap-4">
                <h1 className="text-md font-semibold text-[#2C3E50] dark:text-white">Loading...</h1>
            </div>
        );
    }

    if (isRacesNotFound || !races) {
        return (
            <div className="flex flex-col gap-4">
                <h1 className="text-xl font-semibold text-[#2C3E50] dark:text-white">
                    Races not found
                </h1>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-1 rounded-lg text-[#7b7e81] dark:text-white mt-4 dark:bg-[#282b2f] bg-[#f5f5f5] pt-2">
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
                                fontSize: '1rem',
                                '&.Mui-selected': {
                                    color: theme.palette.primary.light,
                                },
                            },
                            '.MuiTabs-flexContainer': {
                                gap: '15px',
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
                {races.map((race, index) => (
                    <TabPanel value={value} index={index} key={race.id}>
                        <div
                            className="overflow-y-auto list-scroll-container"
                            style={{ maxHeight: '40vh' }}
                        >
                            <TeamRaceChart
                                race={race}
                                teamRaceData={teamRaceData[race.id] ?? null}
                                teamId={team.id}
                            />
                        </div>
                    </TabPanel>
                ))}
            </Box>
        </div>
    );
};

export default TeamRaceDataTabs;
