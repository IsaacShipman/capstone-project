import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TeamsView from '../components/ListView/TeamsView';
import { fetchTeams } from '../handlers/TeamHandlers';
import RacesView from '../components/ListView/RacesView';
import EventSummary from '../components/EventDetails/EventSummary';
import Button from '@mui/material/Button';
import EditIcon from '@mui/icons-material/Edit';
import { fetchEventById } from '../handlers/EventHandlers';
import { Event } from '../types/Types';

// fake race data
const races = [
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
];

export default function EventDetails() {
    const { eventId } = useParams<{ eventId: string }>();
    const [event, setEvent] = useState<Event>();
    const [teams, setTeams] = useState([]);

    useEffect(() => {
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

    useEffect(() => {
        const loadEvent = async () => {
            try {
                if (!eventId) {
                    console.error('Event ID is not defined');
                    return;
                }
                const fetchedEvent = await fetchEventById(Number(eventId));
                setEvent(fetchedEvent);
            } catch (error) {
                console.error('Failed to fetch event:', error);
            }
        };

        loadEvent();
    }, [eventId]);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4 flex justify-between">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId} Details</h1>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<EditIcon />}
                    size="large"
                    className="w-[180px] rounded-md font-bold text-lg"
                    onClick={() => {
                        alert("Edit Event button clicked");
                    }}
                >
                    Edit Event
                </Button>
            </header>

            <div className='flex flex-col gap-4 w-full h-[85vh] overflow-y-auto'>
                {event && <EventSummary event={event} />}

                <div className="flex gap-4 w-full overflow-y-auto pb-2">
                    <div className='flex-1 bg-[#f6f6f6] rounded-lg p-4 shadow-md overflow-y-auto'>
                        <h1 className="font-bold text-lg ml-2">Races</h1>
                        <RacesView items={races} />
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
