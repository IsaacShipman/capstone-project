import { useEffect, useState } from 'react';
import SummaryNode from './SummaryNode';
import { fetchEventById } from '../../handlers/EventHandlers';
import { Event } from '../../types/Types';

interface DashboardSummaryProps {
    ongoingEventId: number | null;
}

const DashboardSummary: React.FC<DashboardSummaryProps> = ({ ongoingEventId }) => {
    const [ongoingEvent, setOngoingEvent] = useState<Event>();

    useEffect(() => {
        const getOngoingEvent = async (eventId: number) => {
            const ongoingEvent = await fetchEventById(eventId);
            setOngoingEvent(ongoingEvent);
        };

        if (ongoingEventId) {
            getOngoingEvent(ongoingEventId);
        } else {
            setOngoingEvent(undefined);
        }
    }, [ongoingEventId]);

    return (
        <div className="flex gap-4 rounded-lg justify-start h-[120px] sm:h-[150px]">
            <SummaryNode
                title={ongoingEvent ? 'Ongoing Event' : 'Upcoming Event'}
                data={ongoingEvent ? ongoingEvent.name : '-'}
                description={
                    ongoingEvent
                        ? new Intl.DateTimeFormat('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                          }).format(new Date(ongoingEvent.date))
                        : 'No event is currently ongoing.'
                }
            />
            {/* Add summary nodes as needed */}
            {/* <SummaryNode title="Registered Teams" data={32} description="" />
            <SummaryNode title="Next Race" data={'T-01:21:00'} description="11/04/25 17:00:00 PM" /> */}
        </div>
    );
};

export default DashboardSummary;
