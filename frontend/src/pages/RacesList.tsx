import { useParams } from 'react-router-dom';
import RacesView from '../components/ListView/RacesView';
import { fetchRaces } from '../handlers/RaceHandlers';
import { useEffect, useState } from 'react';
import { Race } from '../types/Types';
import BackButton from '../components/navigation/BackButton';

const RacesList = () => {
    const { eventId } = useParams<{ eventId: string }>();
    const [races, setRaces] = useState<Race[]>([]);

    useEffect(() => {
        const loadRaces = async () => {
            try {
                const fetchedRaces = await fetchRaces(Number(eventId));
                setRaces(fetchedRaces);
            } catch (error) {
                console.error('Failed to fetch');
            }
        };
        loadRaces();
    }, [eventId]);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none h-full">
            <header className="mb-4">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                        Event {eventId} | Races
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
