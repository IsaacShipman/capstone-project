import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TabPanel from './TabPanel';

interface Team {
    id: number;
    name: string;
    points: number;
}

interface Rank {
    raceId: number;
    name: string;
    teams: Team[];
}

interface ResultsTabsProps {
    ranks: Rank[];
}

const ResultsTabs: React.FC<ResultsTabsProps> = ({ ranks }) => {
    const [value, setValue] = React.useState(0);

    const handleChange = (_: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs
                    value={value}
                    onChange={handleChange}
                    aria-label="dynamic tabs"
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    {ranks.map((rank, index) => (
                        <Tab key={rank.raceId} label={rank.name} />
                    ))}
                </Tabs>
            </Box>
            {ranks.map((rank, index) => (
                <TabPanel key={rank.raceId} value={value} index={index}>
                    <ul>
                        {/* Display each team's detail here */}
                        {rank.teams.map((team) => (
                            <li key={team.id}>
                                {team.name} - {team.points} pts
                            </li>
                        ))}
                    </ul>
                </TabPanel>
            ))}
        </Box>
    );
};

export default ResultsTabs;
