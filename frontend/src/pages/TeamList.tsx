import { useParams } from "react-router-dom";

export default function TeamList() {
    const { eventId } = useParams<{ eventId: string }>();

    return (
        <div>
            <header>
                <h1 className="text-3xl font-black">Teams for Event {eventId}</h1>
            </header>
            <p>This is the teamList page of the application.</p>
        </div>
    );
}