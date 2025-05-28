import React, { useState, useEffect, useMemo } from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import TeamSummary from '../TeamDetails/TeamSummary';
import TeamRaceDataTabs from './TeamRaceDataTabs';
import { Team, TeamRaceData } from '../../types/Types';
import { useTheme } from '@mui/material';
import RaceEnergyMap from '../TeamDetails/RaceEnergyMap';
import TeamDetail from '../TeamDetails/TeamDetail';
import { fetchTeamsByEventId } from '../../handlers/TeamHandlers';
import { useFetch } from '../../hooks/useFetch';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import { useTeamScoreData } from '../../hooks/useTeamScore';

interface TeamDetailTabsProps {
    eventId: number;
    teamData: Team;
    teamRaceData: Record<number, TeamRaceData[]> | null;
}

const TeamDetailTabs: React.FC<TeamDetailTabsProps> = ({ eventId, teamData, teamRaceData }) => {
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

    const handleChange = (_: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    useEffect(() => {
        setValue(0);
    }, [teamData.id]);

    const stableTeams = useMemo(() => teams ?? [], [teams]);
    const stableRaces = useMemo(() => races ?? [], [races]);

    const { scores, totalScore } = useTeamScoreData(
        teamData,
        teamRaceData,
        stableTeams,
        stableRaces
    );

    if (teamsLoading || racesLoading) {
        return <div className="text-gray-800 dark:text-white">Loading...</div>;
    }

    if (isTeamsNotFound || !teams || teams.length === 0) {
        return <div className="text-gray-800 dark:text-white">No teams found for this event.</div>;
    }

    if (isRacesNotFound || !races || races.length === 0) {
        return <div className="text-gray-800 dark:text-white">No races found for this event.</div>;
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
                            totalRaces={Object.values(teamRaceData ?? {}).length}
                            totalScore={totalScore}
                            teamRaceData={Object.values(teamRaceData ?? {})
                                .flat()
                                .filter((data): data is TeamRaceData => data !== null)}
                        />
                        <TeamRaceDataTabs
                            team={teamData}
                            eventId={eventId}
                            teamRaceData={teamRaceData ?? {}}
                            scores={scores}
                        />
                    </div>
                </TabPanel>
                <TabPanel value={value} index={1}>
                    <TeamDetail team={teamData} onTeamUpdate={(updatedTeam) => {}} />
                </TabPanel>
                <TabPanel value={value} index={2}>
                    <RaceEnergyMap teamId={teamData.id.toString()} eventId={eventId} />
                </TabPanel>
            </Box>
        </div>
    );
};

export default TeamDetailTabs;
