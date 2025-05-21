import List from '@mui/material/List';
import EventListItem from './EventListItem';

interface EventsViewProps {
    items: any[];
    ongoingEventId: number | null;
    toggleEventStatus: (eventId: number, isOngoing: boolean) => void;
    deleteEvent: (eventId: number) => void;
}

const EventsView: React.FC<EventsViewProps> = ({
    items,
    ongoingEventId,
    toggleEventStatus,
    deleteEvent,
}) => {
    return (
        <List sx={{ p: 4, pl: 2, backgroundColor: '#f2f2f2', borderRadius: 2 }}>
            {items.map((item) => (
                <EventListItem
                    key={item.id}
                    event={item}
                    ongoingEventId={ongoingEventId}
                    toggleEventStatus={toggleEventStatus}
                    deleteEvent={deleteEvent}
                />
            ))}
        </List>
    );
};

export default EventsView;
