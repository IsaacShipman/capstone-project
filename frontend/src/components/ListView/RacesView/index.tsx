import List from '@mui/material/List';
import RaceListItem from './RaceListItem';
import { useTheme } from '@mui/material';

interface RacesViewProps {
    items: any[];
}

const RacesView: React.FC<RacesViewProps> = ({ items }) => {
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
            {items.map((item) => (
                <RaceListItem key={item.id} race={item} />
            ))}
        </List>
    );
};

export default RacesView;
