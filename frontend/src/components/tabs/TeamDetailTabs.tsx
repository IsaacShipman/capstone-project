import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import TeamSummary from '../TeamDetails/TeamSummary';
import TeamRaces from '../TeamDetails/TeamRaces';
import { useEffect, useState } from 'react';
import { fetchTeamById } from '../../handlers/TeamHandlers';
import { Team, TeamRaceData } from '../../types/Types';

interface TeamDetailTabsProps {
    eventId: number;
    teamData: Team | undefined;
    teamRaceData: Record<number, TeamRaceData[] | null>;
}

const TeamDetailTabs: React.FC<TeamDetailTabsProps> = ({ eventId, teamData, teamRaceData }) => {
    const [value, setValue] = React.useState(0);

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    if (!teamData) {
        return (
            <div className="flex flex-col gap-4">
                <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl p-2 shadow-md">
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
                        <Tab label="Dashboard" />
                        <Tab label="Results" />
                        <Tab label="Team Details" />
                    </Tabs>
                </Box>
                <TabPanel value={value} index={0}>
                    <TeamSummary
                        team={teamData}
                        totalRaces={Object.values(teamRaceData).length}
                        averageEfficiency={1}
                        bestRaceTime={1}
                    />
                    <TeamRaces team={teamData} eventId={eventId} teamRaceData={teamRaceData} />
                </TabPanel>
                <TabPanel value={value} index={1}>
                    Item Three
                </TabPanel>
                <TabPanel value={value} index={2}>
                    Item Four
                </TabPanel>
            </Box>
        </div>
    );
};

export default TeamDetailTabs;
