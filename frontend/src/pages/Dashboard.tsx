import ListView from '../components/ListView';

const fake_events = [
    { id: 1, name: 'Event 1', time: '1:00 PM', teams: [1, 2, 6, 4], length: '5 laps' },
    { id: 2, name: 'Event 2', time: '2:00 PM', teams: [1, 2, 3], length: '10 laps' },
    { id: 3, name: 'Event 3', time: '3:00 PM', teams: [2, 3], length: '15 laps' },
]

export default function Dashboard() {
    return (
        <div>
            <header>
                <h1 className="text-3xl font-black">Dashboard</h1>
                {/* Search component */}
            </header>

            {/* Array of statistics component */}

            {/* Create new Event button component */}

            {/* List of Upcoming Events component */}
            <ListView items={fake_events} items_type={"events"} />
        </div>
    );
}