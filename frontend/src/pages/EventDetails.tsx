import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TeamsView from '../components/ListView/TeamsView';
import { fetchTeams } from '../handlers/TeamHandlers';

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
                <div className='flex flex-1 gap-4 max-h-[15vh]'>
                    <div className="flex-1 p-4 bg-white text-black rounded-lg shadow-md max-w-[20vw] ">
                        <div className="flex flex-col p-4">
                            <h2 className="text-md text-[#7F8C8D] mb-2">Total Teams</h2>
                            <h1 className="text-2xl font-bold text-[#2C3E50]">28 Teams</h1>

                        </div>
                    </div>
                    <div className="flex-1 p-4 bg-white text-black rounded-lg shadow-md max-w-[20vw] ">
                        <div className="flex flex-col p-4">
                            <h2 className="text-md text-[#7F8C8D] mb-2">Total Races</h2>
                            <h1 className="text-2xl font-bold text-[#2C3E50]">3/5 Completed</h1>

                        </div>
                    </div>
                </div>


                <div className="flex gap-4 w-full overflow-y-auto">
                    <div className='flex-1 bg-[#f6f6f6] rounded-lg p-4 shadow-md'>
                        <h1 className="font-bold text-lg ml-2">Races</h1>
                        <TeamsView items={teams} />
                    </div>

                    <div className='w-[30%] bg-[#f6f6f6] rounded-lg p-4 shadow-md'>
                        <h1 className="font-bold text-lg ml-2">Teams</h1>
                        <TeamsView items={teams} />
                    </div>
                </div>
            </div>
        </div >
    );
}
