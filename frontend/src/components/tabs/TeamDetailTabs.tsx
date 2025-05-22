import * as React from 'react';
import { useState } from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import TeamSummary from '../TeamDetails/TeamSummary';
import TeamRaceDataTabs from './TeamRaceDataTabs';
import { Team, TeamRaceData } from '../../types/Types';
import RaceEnergyMap from './RaceEnergyMap';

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

    if (!teamData || !teamRaceData) {
        return (
            <div className="flex flex-col gap-4">
                <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
            </div>
        );
    }





    function getRaceTime(raceData: TeamRaceData[]): number {
        const times = raceData.map((d) => new Date(d.time).getTime() / 1000);
        return times[times.length - 1] - times[0];
    }

    function getBestRaceTime(teamRaceData: Record<number, TeamRaceData[] | null>): number {
        let bestTime = Number.MAX_VALUE;
        // Go through all race data and find the best time
        Object.values(teamRaceData).forEach((raceData) => {
            if (!raceData || raceData.length === 0) return 0;
            const raceTime = getRaceTime(raceData);
            if (raceTime < bestTime) {
                bestTime = raceTime;
            }
        });
        if (bestTime === Number.MAX_VALUE) {
            return 0;
        }
        return bestTime;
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
                        <Tab label="Power Usage" />
                    </Tabs>
                </Box>
                <TabPanel value={value} index={0}>
                    <TeamSummary
                        team={teamData}
                        totalRaces={Object.values(teamRaceData).length}
                        averageEfficiency={1}
                        bestRaceTime={getBestRaceTime(teamRaceData)}
                    />
                    <TeamRaceDataTabs
                        team={teamData}
                        eventId={eventId}
                        teamRaceData={teamRaceData}
                    />
                </TabPanel>
                <TabPanel value={value} index={1}>
                    Item Three
                </TabPanel>
                <TabPanel value={value} index={2}>
                    Item Four
                </TabPanel>
                <TabPanel value={value} index={3}>
                  
                        <RaceEnergyMap 
                            teamId={teamData.id.toString()} 
                            raceId={parseInt(Object.keys(teamRaceData)[0])} 
                        />
                
                </TabPanel>
            </Box>
        </div>
    );
};

export default TeamDetailTabs;
