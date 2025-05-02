import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';
import TeamSummary from '../TeamDetails/TeamSummary';
import TeamRaces from '../TeamDetails/TeamRaces';
import { useEffect, useState } from 'react';
import { fetchTeamById } from '../../handlers/TeamHandlers';
import { Team } from '../../types/Types';

interface TeamDetailTabsProps {
  eventId: string;
  teamId: string;
}

const TeamDetailTabs: React.FC<TeamDetailTabsProps> = ({ eventId, teamId }) => {
  const [value, setValue] = React.useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const [teamData, setTeamData] = useState<Team>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const fetchTeamData = async () => {
          try {
              if (!teamId) {
                  console.error('Team ID is not defined');
                  return;
              }
              const data = await fetchTeamById(Number(teamId));
              setTeamData(data);
          } catch (error) {
              console.error('Error fetching team data:', error);
          } finally {
              setLoading(false);
          }
      };
      fetchTeamData();
  }, [teamId]);

  return (
    <div className="bg-white rounded-xl p-2 shadow-md">
      <Box sx={{ width: '100%' }}>
        <Box>
          <Tabs value={value}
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
            }}>
            <Tab label="Overview"/>
            <Tab label="Races" />
            <Tab label="Results" />
            <Tab label="Team Details" />
          </Tabs>
        </Box>
        <TabPanel value={value} index={0}>
          <TeamSummary team={teamData} />
        </TabPanel>
        <TabPanel value={value} index={1}>
          <TeamRaces team={teamData} eventId={Number(eventId)}/>
        </TabPanel>
        <TabPanel value={value} index={2}>
          Item Three
        </TabPanel>
        <TabPanel value={value} index={3}>
          Item Four
        </TabPanel>
      </Box>
    </div>
  );
}

export default TeamDetailTabs;