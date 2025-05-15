import List from '@mui/material/List';
import EventListItem from './EventListItem';

interface EventsViewProps {
    items: any[];
    ongoingEventId: number | null;
}

const EventsView: React.FC<EventsViewProps> = ({ items, ongoingEventId }) => {
    return (
        <List sx={{ pr: 2 }}>
            {items.map((item) => (
                <EventListItem key={item.id} event={item} ongoingEventId={ongoingEventId} />
            ))}
        </List>
    );
};

export default EventsView;
