import { useParams } from 'react-router-dom';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{ eventId: string; teamId: string }>();
    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId} | Team {teamId} Details</h1>
            </header>
            <p>
                This is the team detail page of team {teamId} for event {eventId}.
            </p>
        </div>
    );
}
