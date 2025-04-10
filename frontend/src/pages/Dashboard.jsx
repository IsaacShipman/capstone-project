import ListView from "../components/ListView";

//Placeholder data to populate the list
const fake_events = [
    { id: 1, name: 'Event 1', time: '1:00 PM', teams: [1, 2, 6, 4], length: '5 laps'},
    { id: 2, name: 'Event 2', time: '2:00 PM', teams: [1, 2, 3], length: '10 laps'},
    { id: 3, name: 'Event 3', time: '3:00 PM', teams: [2, 3], length: '15 laps'},
]

export default function Dashboard() {
    return (
        <div>
            <h1>Dashboard Page</h1>
            <p>This is the dashboard page of the application.</p>

            <ListView items={fake_events} items_type="events"/>
        </div>
    );
}