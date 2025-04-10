import { useParams } from "react-router-dom";
import ListView from "../components/ListView";

const fake_teams = [
    { id: 1, name: 'Team 1', vehicle_type: 'Kart', vehicle_class: 'Open' },
    { id: 2, name: 'Team 2', vehicle_type: 'Kart', vehicle_class: 'Open' },
    { id: 3, name: 'Team 3', vehicle_type: 'Bike', vehicle_class: 'Standard' },
]

export default function TeamList() {
    const { eventId } = useParams<{ eventId: string }>();

    return (
        <div>
            <header>
                <h1 className="text-3xl font-black">Teams for Event {eventId}</h1>
            </header>
            <p>This is the teamList page of the application.</p>
            <ListView items={fake_teams} items_type={"teams"} />
        </div>
    );
}