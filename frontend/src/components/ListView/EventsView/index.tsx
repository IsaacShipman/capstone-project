import List from '@mui/material/List';
import EventListItem from './EventListItem';
import { useTheme } from '@mui/material';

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
