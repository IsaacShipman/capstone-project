import { useEffect, useState } from 'react';
import SummaryNode from './SummaryNode';
import { fetchEventById } from '../../handlers/EventHandlers';
import { useFetch } from '../../hooks/useFetch';

interface DashboardSummaryProps {
    ongoingEventId: number | null;
}

const DashboardSummary: React.FC<DashboardSummaryProps> = ({ ongoingEventId }) => {
    const { data: ongoingEvent, isNotFound: ongoingNotFound } = useFetch(() => {
        if (ongoingEventId === null || ongoingEventId === 0) return Promise.resolve(null);
        return fetchEventById(ongoingEventId);
    }, [ongoingEventId]);

    return (
        <div className="flex gap-4 rounded-lg justify-start h-[120px] sm:h-[150px]">
            <SummaryNode
                title={ongoingEvent && !ongoingNotFound ? 'Ongoing Event' : 'Upcoming Event'}
                data={ongoingEvent && !ongoingNotFound ? ongoingEvent.name : '-'}
                description={
                    ongoingEvent && !ongoingNotFound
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
                titleRoute={
                    ongoingEvent && !ongoingNotFound ? `/events/${ongoingEvent.id}` : undefined
                }
            />
        </div>
    );
};

export default DashboardSummary;
