import { useParams } from 'react-router-dom';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{ eventId: string; teamId: string }>();
    return (
        <div>
            <header>
                <h1 className="text-3xl font-black">
                    Team {teamId} for Event {eventId}
                </h1>
            </header>
            <p>
                This is the team detail page of team {teamId} for event {eventId}.
            </p>
        </div>
    );
}
