import EventSummaryNode from './EventSummaryNode';
import { Event } from '../../types/Types';

interface EventSummaryProps {
    event: Event | undefined;
    isOngoing: boolean;
}

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(date);
};

const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    }).format(date);
};

const EventSummary: React.FC<EventSummaryProps> = ({ event, isOngoing }) => {
    return (
        <>
            {event ? (
                <div className="flex flex-1 gap-4 max-h-[12vh]">
                    <EventSummaryNode title="Event Date" value={formatDate(event.date)} />
                    <EventSummaryNode title="Event Time" value={formatTime(event.date)} />
                    <EventSummaryNode title="Location" value={event.location} />
                    {/* TODO: Give Event a status */}
                    <EventSummaryNode
                        title="Status"
                        value={isOngoing ? 'Ongoing' : 'Not Started'}
                    />
                </div>
            ) : (
                <div>
                    <EventSummaryNode title="" value={'Loading...'} />
                </div>
            )}
        </>
    );
};

export default EventSummary;
