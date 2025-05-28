import EventListItem from './EventListItem';
import { useTheme } from '@mui/material';
import ListView from '../ListView';
import { Event } from '../../../types/Types';

interface EventsViewProps {
    items: Event[];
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
        <ListView
            items={items}
            renderItem={(item) => (
                <EventListItem
                    key={item.id}
                    event={item}
                    ongoingEventId={ongoingEventId}
                    toggleEventStatus={toggleEventStatus}
                    deleteEvent={deleteEvent}
                />
            )}
        />
    );
};

export default EventsView;
