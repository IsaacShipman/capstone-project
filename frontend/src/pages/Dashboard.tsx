
import Button from '@mui/material/Button';
import DashboardSummary from '../components/dashboard/DashboardSummary';
import ListView from '../components/ListView';
import AddIcon from '@mui/icons-material/Add';
import EventListItem from '../components/listitems/EventListItem';
import { useEffect, useState } from 'react';
import { fetchEvents } from '../handlers/EventHandlers';

// Fake event list for visualisation
const fake_events = [
    { id: 1, name: 'Event 1', time: '1:00 PM', teams: [1, 2, 6, 4], length: '5 laps' },
    { id: 2, name: 'Event 2', time: '2:00 PM', teams: [1, 2, 3], length: '10 laps' },
    { id: 3, name: 'Event 3', time: '3:00 PM', teams: [2, 3], length: '15 laps' },
    { id: 4, name: 'Event 4', time: '4:00 PM', teams: [1, 2, 3, 4], length: '20 laps' },
    { id: 5, name: 'Event 5', time: '5:00 PM', teams: [1, 2], length: '25 laps' },
]

// Fake ongoing event for visualisation
const ongoing_event = { id: 1, name: 'Event 1', time: '1:00 PM', teams: [1, 2, 6, 4], length: '5 laps' };

export default function Dashboard() {
    const [events, setEvents] = useState([]);
    
        useEffect(() => {
            // Fetch teams from the database
            const loadEvents = async () => {
                try {
                    const fetchedEvents = await fetchEvents();
                    setEvents(fetchedEvents);
                } catch (error) {
                    console.error("Failed to fetch teams:", error);
                }
            };
    
            loadEvents();
        }, []);
    return (
        <div className='flex flex-col gap-4 rounded-lg p-4'>
            <header className='mb-4'>
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Dashboard</h1>
                {/* Search component */}
            </header>

            {/* Array of statistics component */}
            <div className='mb-4'>
                <DashboardSummary />
            </div>

            {/* If an event is ongoing, show that events details. We can expect at most one event to be ongoing at a time */}
            {ongoing_event && (
                <div className='mb-6 p-2 rounded-lg shadow-sm bg-white animate-pulse-glow '>
                    <h1 className='font-bold text-lg ml-2'>Ongoing Event</h1>
                    <div className='w-[98%]'>
                        {/* Need to have some method to adjust buttons shown in event list item, so that start can be removed.*/}
                        <EventListItem event={ongoing_event} />
                    </div>

                </div>
            )}

            {/* Create new Event button component */}
            <Button variant="contained" color="primary" startIcon={<AddIcon />} size="medium" className='w-[180px] rounded-md font-bold text-lg'>
                Create New Event
            </Button>

            {/* List of Upcoming Events component */}
<<<<<<< HEAD
            <h1 className='font-bold text-lg ml-2 mt-2'>Upcoming Events</h1>
            <div className='overflow-auto max-h-[58vh] rounded-lg'>
                <ListView items={fake_events} items_type={"events"} />
            </div>
        </div >
=======
            <ListView items={events} items_type={"events"} />
        </div>
>>>>>>> 34512d970520c86a9ed1b4b4961ad2a934005c55
    );
}