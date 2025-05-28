import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import { Race, Team, TeamRaceData, Score } from '../../types/Types';
import TeamRaceChart from '../TeamDetails/TeamRaceChart';
import { useState, useEffect } from 'react';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { useTheme } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '@mui/material/Button';
import axios from 'axios';
import { useFetch } from '../../hooks/useFetch';

interface TeamRaceDataTabsProps {
    team: Team;
    eventId: number;
    teamRaceData: Record<number, TeamRaceData[] | null>;
    scores?: Record<number, Score>;
}

const TeamRaceDataTabs: React.FC<TeamRaceDataTabsProps> = ({
    team,
    eventId,
    teamRaceData,
    scores,
}) => {
    const theme = useTheme();
    const [value, setValue] = useState(0);
    const [searchParams] = useSearchParams();
    const [dnfStates, setDnfStates] = useState<Record<number, boolean>>({});
    const [dqStates, setDqStates] = useState<Record<number, boolean>>({});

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
    }, [eventId, team, searchParams]);

    useEffect(() => {
        if (!team || !team.race_status) {
            setDnfStates({});
            setDqStates({});
            return;
        }
        const statusMap = parseStatusToMap(team.race_status);
        const dnf: Record<number, boolean> = {};
        const dq: Record<number, boolean> = {};
        Object.keys(statusMap).forEach((raceId) => {
            const status = statusMap[parseInt(raceId, 10)];
            if (status === 1) {
                dnf[parseInt(raceId, 10)] = true;
            } else if (status === 2) {
                dq[parseInt(raceId, 10)] = true;
            }
        });
        setDnfStates(dnf);
        setDqStates(dq);
    }, [team]);

    async function setRaceStatus(raceId: number, status: number) {
        if (!team) return;
        if (!team.race_status) {
            team.race_status = raceId + ':' + status;
            console.log('Setting race status:', team.race_status);
            return;
        }

        // Seperate the status string by ",", each status is in the format "raceId:status"
        const statusMap = parseStatusToMap(team.race_status);
        statusMap[raceId] = status;
        const newStatusString = convertMapToStatusString(statusMap);
        team.race_status = newStatusString;
        console.log('Setting race status:', team.race_status);
        await axios.put(`/teams/${team.id}`, team);
    }

    function parseStatusToMap(statusString: string): Record<number, number> {
        const map: Record<number, number> = {};
        statusString.split(",").forEach(entry => {
            const parts = entry.split(":");
            if (parts.length === 2) {
                const raceId = parts[0]?.trim();
                const status = parts[1]?.trim();
                if (raceId && status) {
                    map[parseInt(raceId, 10)] = parseInt(status, 10);
                }
            }
        });
        return map;
    }

    function convertMapToStatusString(map: Record<number, number>): string {
        return Object.entries(map)
            .map(([raceId, status]) => `${raceId}:${status}`)
            .join(',');
    }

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
                            if (race.event_id !== eventId) {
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
                                teamId={team?.id}
                                score={scores?.[race.id]?.score}
                            />
                        </div>
                        <div className="flex flex-row gap-2 mt-4">
                            {!dqStates[race.id] && (
                                <Button
                                    variant={'contained'}
                                    color={dnfStates[race.id] ? 'error' : 'primary'}
                                    size="large"
                                    className="flex-1 rounded-md font-bold text-lg max-w-[150px]"
                                    onClick={() => {
                                        if (dnfStates[race.id]) {
                                            setRaceStatus(race.id, 0);
                                        } else {
                                            setRaceStatus(race.id, 1);
                                        }
                                        setDnfStates((prev) => ({
                                            ...prev,
                                            [race.id]: !prev[race.id],
                                        }));
                                        // Refresh the page to update the URL with
                                        window.location.reload();
                                    }}
                                >
                                    {dnfStates[race.id] ? 'Unmark DNF' : 'Mark As DNF'}
                                </Button>
                            )}

                            {!dnfStates[race.id] && (
                                <Button
                                    variant={'contained'}
                                    color={dqStates[race.id] ? 'error' : 'primary'}
                                    size="large"
                                    className="flex-1 rounded-md font-bold text-lg max-w-[150px]"
                                    onClick={() => {
                                        if (dqStates[race.id]) {
                                            setRaceStatus(race.id, 0);
                                        } else {
                                            setRaceStatus(race.id, 2);
                                        }
                                        setDqStates((prev) => ({
                                            ...prev,
                                            [race.id]: !prev[race.id],
                                        }));
                                        window.location.reload();
                                    }}
                                >
                                    {dqStates[race.id] ? 'Unmark DQ' : 'Mark As DQ'}
                                </Button>
                            )}
                        </div>
                    </TabPanel>
                ))}
            </Box>
        </div>
    );
};

export default TeamRaceDataTabs;
