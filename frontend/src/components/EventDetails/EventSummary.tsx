import EventSummaryNode from "./EventSummaryNode";
import { Event } from "../../types/Types";

interface EventSummaryProps {
    event: Event | undefined;
}

const EventSummary: React.FC<EventSummaryProps> = ({ event }) => {
    return (
        <>
            {
                event ? (
                    <div className='flex flex-1 gap-4 max-h-[14vh]' >
                        <EventSummaryNode title="Event Name" value={event.name} />
                        <EventSummaryNode title="Event Date" value={event.date} />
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