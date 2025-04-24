import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import TeamSummary from '../components/TeamDetails/TeamSummary';
import { Team } from '../types/Types';
import { fetchTeamById } from '../handlers/TeamHandlers';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{ eventId: string; teamId: string }>();
    const [teamData, setTeamData] = useState<Team>();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTeamData = async () => {
            try {
                if (!teamId) {
                    console.error('Team ID is not defined');
                    return;
                }
                const data = await fetchTeamById(Number(teamId));
                setTeamData(data);
            } catch (error) {
                console.error('Error fetching team data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchTeamData();
    }, [teamId]);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId} | Team {teamId} Details</h1>
            </header>

            <TeamSummary team={teamData} />

        </div>
    );
}
