import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from '../tabs/TabPanel';
import { useState } from 'react';
import { Race, Team, TeamRaceData } from '../../types/Types';
import RaceDetailsDashboard from './RaceDetailsDashboard';

interface RaceDetailTabsProps {
    eventId: number;
    raceData: Race;
    teamData: Team[] | undefined;
}

const RaceDetailTabs: React.FC<RaceDetailTabsProps> = ({ eventId, raceData, teamData }) => {
    const [value, setValue] = useState(0);

    const handleChange = (newValue: number) => {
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
                        onChange={(_e, newValue) => handleChange(newValue)}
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
                    <RaceDetailsDashboard raceData={raceData} />
                </TabPanel>
                <TabPanel value={value} index={1}>
                    2
                </TabPanel>
                <TabPanel value={value} index={2}>
                    3
                </TabPanel>
            </Box>
        </div>
    );
};

export default RaceDetailTabs;
