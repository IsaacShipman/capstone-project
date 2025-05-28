import BackButton from '../components/navigation/BackButton';
import LeaderboardTabs from '../components/tabs/LeaderboardTabs';
import { useParams } from 'react-router-dom';
import { fetchEventById } from '../handlers/EventHandlers';
import { useFetch } from '../hooks/useFetch';

export default function EventLeaderboard() {
    const { eventId } = useParams<{ eventId: string }>();
    const { data: event } = useFetch(() => fetchEventById(Number(eventId)), [eventId]);

    return (
        <div className="flex-1 rounded-lg p-4 overflow-y-auto">
            <header className="mb-4 flex justify-between w-full items-center">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                        {event?.name ?? 'Event'} | Leaderboard
                    </h1>
                </div>
            </header>
            <LeaderboardTabs eventId={Number(eventId)} />
        </div>
    );
}
