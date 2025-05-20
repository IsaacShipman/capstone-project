import EventSummaryNode from "./EventSummaryNode";
import { Event } from "../../types/Types";

interface EventSummaryProps {
    event: Event | undefined;
}

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(date);
};

const EventSummary: React.FC<EventSummaryProps> = ({ event }) => {
    return (
        <>
            {
                event ? (
                    <div className='flex flex-1 gap-4 max-h-[14vh]' >
                        <EventSummaryNode title="Event Name" value={event.name} />
                        <EventSummaryNode title="Event Date" value={formatDate(event.date)} />
                        <EventSummaryNode title="Location" value={event.location} />
                    </div>
                ) : (
                    <div>
                        <EventSummaryNode title="" value={"Loading..."} />
                    </div>
                )}
        </>
    );
}

export default EventSummary;