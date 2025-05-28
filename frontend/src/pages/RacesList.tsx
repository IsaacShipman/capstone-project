import { useParams } from 'react-router-dom';
import RacesView from '../components/ListView/RacesView';
import { fetchRaces, fetchRacesByEventId } from '../handlers/RaceHandlers';
import BackButton from '../components/navigation/BackButton';
import { useFetch } from '../hooks/useFetch';
import Loading from '../components/Responses/Loading';
import NotFound from '../components/Responses/NotFound';
import { fetchEventById } from '../handlers/EventHandlers';

const RacesList = () => {
    const { eventId } = useParams<{ eventId: string }>();
    const {
        data: races,
        loading: racesLoading,
        isNotFound: isRacesNotFound,
    } = useFetch(() => fetchRacesByEventId(Number(eventId)), [eventId]);
    const { data: event } = useFetch(() => fetchEventById(Number(eventId)), [eventId]);

    if (racesLoading) {
        return <Loading />;
    }

    if (isRacesNotFound || !races) {
        return <NotFound itemType="Races" route={`/events/${eventId}`} />;
    }

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none h-full">
            <header className="mb-4">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                        {event?.name ?? 'Event'} | Races
                    </h1>
                </div>
            </header>

            <div className="overflow-y-auto h-[85vh]">
                <h1 className="font-bold text-lg ml-2 mt-2 dark:text-white">Participating Teams</h1>
                <div className="overflow-auto rounded-lg">
                    <RacesView items={races} />
                </div>
            </div>
        </div>
    );
};

export default RacesList;
