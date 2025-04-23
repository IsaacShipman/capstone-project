import List from '@mui/material/List';
import EventListItem from './EventListItem';

interface EventsViewProps {
    items: any[];
}

const EventsView: React.FC<EventsViewProps> = ({ items }) => {
    return (
        <List sx={{ pr: 2 }}>
            {items.map((item) => (
                <EventListItem key={item.id} event={item} />
            ))}
        </List>
    );
};

export default EventsView;
