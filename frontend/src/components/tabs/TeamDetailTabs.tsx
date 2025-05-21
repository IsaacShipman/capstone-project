import * as React from 'react';
import { useState } from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import TeamSummary from '../TeamDetails/TeamSummary';
import TeamRaceDataTabs from './TeamRaceDataTabs';
import { Team, TeamRaceData } from '../../types/Types';

import Button from '@mui/material/Button';
import EditTeamModal from '../Modal/EditTeamModal';
import { updateTeam } from '../../handlers/TeamHandlers';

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

    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editTeamData, setEditTeamData] = useState<{
        name: string;
        vehicle_type: string;
        vehicle_class: string;
        event_id: number;
    }>({
        name: '',
        vehicle_type: '',
        vehicle_class: '',
        event_id: 0,
    });
    const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);

    const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditTeamData((prev) => ({
        ...prev,
        [name]: name === 'event_id' || name === 'position' || name === 'lap_time'
            ? Number(value)
            : value,
    }));
};

const handleEditTeam = async (teamData: typeof editTeamData) => {
    if (selectedTeamId == null) return;
    await updateTeam(selectedTeamId, teamData);
    setEditModalOpen(false);
    // Optionally refresh teams list here
};

// To open the modal for a specific team:
const openEditModal = (team: Team) => {
    setEditTeamData(team);
    setSelectedTeamId(team.id);
    setEditModalOpen(true);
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
                        <Button
                            className="w-[180px] rounded-md font-bold text-lg mb-3"
                            sx={{m1:'10%', fontSize: '1.2rem', color: '#2C3E50', fontWeight: 'bold' }}
                            onClick={() => openEditModal(teamData)}>Edit Team</Button>
                        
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
            </Box>

            <EditTeamModal
                isOpen={editModalOpen}
                onClose={() => setEditModalOpen(false)}
                onEdit={handleEditTeam}
                teamData={editTeamData}
                onInputChange={handleEditInputChange}
            />
        </div>
    );
};

export default TeamDetailTabs;
