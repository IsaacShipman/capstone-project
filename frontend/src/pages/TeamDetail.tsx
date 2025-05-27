import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Team, TeamDraft, TeamRaceData } from '../types/Types';
import { fetchTeamById, updateTeam } from '../handlers/TeamHandlers';
import TeamDetailTabs from '../components/tabs/TeamDetailTabs';
import EditTeamModal from '../components/Modal/EditTeamModal';
import BackButton from '../components/navigation/BackButton';
import { fetchDataByTeam } from '../handlers/TeamRaceDataHandlers';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{
        eventId: string | undefined;
        teamId: string | undefined;
    }>();
    const [teamData, setTeamData] = useState<Team | null>();
    const [teamRaceData, setTeamRaceData] = useState<Record<number, TeamRaceData[] | null>>({});

    // Edit team modal state
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editTeamData, setEditTeamData] = useState<TeamDraft>({
        name: '',
        vehicle_type: '',
        vehicle_class: '',
        event_id: 0,
    });

    const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditTeamData((prev) => ({
            ...prev,
            [name]:
                name === 'event_id' || name === 'position' || name === 'lap_time'
                    ? Number(value)
                    : value,
        }));
    };

    const handleEditTeam = async (teamData: typeof editTeamData) => {
        if (teamId) {
            await updateTeam(Number(teamId), teamData);
        }
        setEditModalOpen(false);

        // Refresh team data
        if (teamId) {
            const updatedTeam = await fetchTeamById(Number(teamId));
            setTeamData(updatedTeam);
        }
    };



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
                const data = await fetchDataByTeam(Number(teamId));
                if (!data) {
                    console.warn('No data found for the team');
                    setTeamRaceData({}); // Clear previous data
                    return;
                }
                setTeamRaceData(data);
            } catch (error) {
                console.error('Error fetching team race data:', error);
                setTeamRaceData({}); // Also clear data on error
            }
        };

        fetchAllRaces();
    }, [eventId, teamData, teamId]);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4 flex flex-row items-center justify-between">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                        Event {eventId} | {teamData?.name ?? 'loading name'}
                    </h1>
                </div>


            </header>
            {eventId && teamId && teamData ? (
                <TeamDetailTabs
                    key={teamId}
                    eventId={Number(eventId)}
                    teamData={teamData}
                    teamRaceData={teamRaceData}
                />
            ) : (
                <p className="text-black dark:text-white">Loading...</p>
            )}

            <EditTeamModal
                isOpen={editModalOpen}
                onClose={() => setEditModalOpen(false)}
                onEdit={handleEditTeam}
                teamData={editTeamData}
                onInputChange={handleEditInputChange}
            />
        </div>
    );
}
