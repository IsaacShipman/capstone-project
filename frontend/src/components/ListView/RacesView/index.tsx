import List from '@mui/material/List';
import RaceListItem from './RaceListItem';

interface RacesViewProps {
    items: any[];
}

const RacesView: React.FC<RacesViewProps> = ({ items }) => {
    return (
        <List>
            {items.map((item) => (
                <RaceListItem key={item.id} race={item} />
            ))}
        </List>
    );
};

export default RacesView;
