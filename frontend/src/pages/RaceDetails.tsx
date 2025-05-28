import { useParams } from 'react-router-dom';
import RaceDetailTabs from '../components/RaceDetails/RaceDetailTabs';
import BackButton from '../components/navigation/BackButton';
import { fetchRaceById } from '../handlers/RaceHandlers';
import { fetchTeamsByEventId } from '../handlers/TeamHandlers';
import { useFetch } from '../hooks/useFetch';
import NotFound from '../components/Responses/NotFound';
import Loading from '../components/Responses/Loading';

const RaceDetails = () => {
    const { eventId, raceId } = useParams<{ eventId: string; raceId: string }>();

    const {
        data: raceData,
        loading: raceLoading,
        isNotFound: isRaceNotFound,
    } = useFetch(() => fetchRaceById(Number(eventId), Number(raceId)), [eventId, raceId]);

    const {
        data: teamData,
        loading: teamLoading,
    } = useFetch(() => fetchTeamsByEventId(Number(eventId)), [eventId]);

    if (raceLoading || teamLoading || !teamData) {
        return <Loading />;
    }

    if (isRaceNotFound || !raceData) {
        return <NotFound itemType="Race" route={`/events/${eventId}/races`} />;
    }


    return (
        <div className="flex flex-col gap-4 rounded-lg p-4">
            <header className="mb-4 flex justify-between w-full items-center">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                        Event {eventId} | Race {raceId} Details
                    </h1>
                </div>
            </header>

            <RaceDetailTabs raceData={raceData} teamData={teamData} />
        </div>
    );
};

export default RaceDetails;
