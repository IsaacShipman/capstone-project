import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import TeamSummary from '../components/TeamDetails/TeamSummary';
import { Team, TeamRaceData } from '../types/Types';
import { fetchTeamById } from '../handlers/TeamHandlers';
import TeamDetailTabs from '../components/tabs/TeamDetailTabs';
import { fetchAllTeamRaceDataById } from '../handlers/TeamRaceDataHandlers';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{
        eventId: string | undefined;
        teamId: string | undefined;
    }>();
    const [teamData, setTeamData] = useState<Team>();
    // race_id : TeamRaceData[]
    const [teamRaceData, setTeamRaceData] = useState<Record<number, TeamRaceData[] | null>>({});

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
            }
        };
        fetchTeamData();
    }, [teamId]);

    useEffect(() => {
        const fetchAllRaces = async () => {
            try {
                if (!teamData) return;
                const data = await fetchAllTeamRaceDataById(Number(teamId));
                if (!data) {
                    console.warn('No data found for the team');
                    return;
                }
                const newRaceData: Record<number, TeamRaceData[]> = {};
                Object.entries(data).forEach(([raceId, raceData]) => {
                    newRaceData[Number(raceId)] = raceData as TeamRaceData[];
                });
                setTeamRaceData(newRaceData);
            } catch (error) {
                console.error('Error fetching team race data:', error);
            }
        };

        fetchAllRaces();
    }, [eventId, teamData]);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                    Event {eventId} | {teamData?.name ?? 'loading name'}
                </h1>
            </header>
            {eventId && teamId ? (
                <TeamDetailTabs
                    eventId={Number(eventId)}
                    teamData={teamData}
                    teamRaceData={teamRaceData}
                />
            ) : (
                <p className="text-red-500">Invalid event or team ID</p>
            )}
        </div>
    );
}
