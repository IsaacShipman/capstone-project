import List from '@mui/material/List';
import TeamListItem from './TeamListItem';
import { useTheme } from '@mui/material';

interface TeamsViewProps {
    items: any[];
    renderItem?: (item: any) => React.ReactNode; // Optional custom render function
}

const TeamsView: React.FC<TeamsViewProps> = ({ items, renderItem }) => {
    const theme = useTheme();
    const themeMode = theme.palette.mode;
    return (
        <List
            sx={{
                p: 4,
                pl: 2,
                backgroundColor: themeMode === 'dark' ? '#242838' : '#f3f3f3',
                borderRadius: 2,
            }}
        >
            {items.map((item) =>
                renderItem ? renderItem(item) : <TeamListItem key={item.id} team={item} />
            )}
        </List>
    );
};

export default TeamsView;
