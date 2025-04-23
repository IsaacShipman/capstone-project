import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TeamsView from '../components/ListView/TeamsView';
import { fetchTeams } from '../handlers/TeamHandlers';
import RacesView from '../components/ListView/RacesView';
import EventSummary from '../components/EventDetails/EventSummary';

export default function EventDetails() {
    const { eventId } = useParams<{ eventId: string }>();
    const [teams, setTeams] = useState([]);

    useEffect(() => {
        // Fetch teams from the database
        const loadTeams = async () => {
            try {
                const fetchedTeams = await fetchTeams();
                setTeams(fetchedTeams);
            } catch (error) {
                console.error('Failed to fetch teams:', error);
            }
        };

        loadTeams();
    }, []);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId} Details</h1>
            </header>

            <div className='flex flex-col gap-4 w-full h-[85vh] overflow-y-auto'>

                <EventSummary />

                <div className="flex gap-4 w-full overflow-y-auto">
                    <div className='flex-1 bg-[#f6f6f6] rounded-lg p-4 shadow-md overflow-y-auto'>
                        <h1 className="font-bold text-lg ml-2">Races</h1>
                        <RacesView items={[
                            {
                                id: 1,
                                name: "Drag Race",
                            },
                            {
                                id: 2,
                                name: "Gymkhana",
                            },
                            {
                                id: 3,
                                name: "Endurance & Efficiency",
                            }
                        ]} />
                    </div>

                    <div className='w-[30%] bg-[#f6f6f6] rounded-lg p-4 shadow-md overflow-y-auto'>
                        <h1 className="font-bold text-lg ml-2">Teams</h1>
                        <TeamsView items={teams} />
                    </div>
                </div>
            </div>
        </div >
    );
}
