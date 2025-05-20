import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import TeamSummary from '../components/TeamDetails/TeamSummary';
import { Team, TeamRaceData } from '../types/Types';
import { fetchTeamById } from '../handlers/TeamHandlers';
import TeamDetailTabs from '../components/tabs/TeamDetailTabs';
import { fetchTeamRaceDataById } from '../handlers/TeamRaceDataHandlers';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{ eventId: string | undefined; teamId: string | undefined }>();
    const [teamData, setTeamData] = useState<Team>();
    const [teamRaceData, setTeamRaceData] = useState<Record<number, TeamRaceData | null>>({});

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
                const newRaceData: Record<number, TeamRaceData | null> = {};
                for (const race of teamData.races) {
                    if (race.event_id != Number(eventId)) {
                        continue;
                    }
                    const data = await fetchTeamRaceDataById(Number(eventId), teamData.id, race.id);
                    // parse the dates to timestamps
                    if (data && data.times) {
                        data.times = data.times.map((time: string) => new Date(time).getTime().toString());
                        // Set the first timestamp to 0 and the rest to the difference from the first timestamp
                        const firstTimestamp = parseInt(data.times[0]);
                        data.times = data.times.map((time: string) => (parseInt(time) - firstTimestamp).toString());
                        // Change to seconds
                        data.times = data.times.map((time: string) => (parseInt(time) / 1000).toString());
                    }
                    newRaceData[race.id] = data ?? null;
                }
                setTeamRaceData(newRaceData);
            } catch (error) {
                console.error('Error fetching team race data:', error);
            }
        };

        fetchAllRaces();
    }, [eventId, teamData]);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none"
            style={{
                flex: 1,
                width: "100%",
                overflowX: "hidden"
            }}
        >
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId} | Team {teamId} | {teamData?.name ?? "loading name"}</h1>
            </header>
            {eventId && teamId ? (
                <TeamDetailTabs eventId={Number(eventId)} teamData={teamData} teamRaceData={teamRaceData} />
            ) : (
                <p className="text-red-500">Invalid event or team ID</p>
            )}
        </div>
    );
}
