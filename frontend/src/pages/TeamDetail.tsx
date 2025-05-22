import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import TeamSummary from '../components/TeamDetails/TeamSummary';
import { Team, TeamRaceData } from '../types/Types';
import { fetchTeamById, updateTeam } from '../handlers/TeamHandlers';
import TeamDetailTabs from '../components/tabs/TeamDetailTabs';
import { fetchAllTeamRaceDataById } from '../handlers/TeamRaceDataHandlers';
import Button from '@mui/material/Button';
import EditTeamModal from '../components/Modal/EditTeamModal';
import BackButton from '../components/navigation/BackButton';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{
        eventId: string | undefined;
        teamId: string | undefined;
    }>();
    const [teamData, setTeamData] = useState<Team>();
    // race_id : TeamRaceData[]
    const [teamRaceData, setTeamRaceData] = useState<Record<number, TeamRaceData[] | null>>({});

    // Edit team modal state
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editTeamData, setEditTeamData] = useState<{
        name: string;
        vehicle_type: string;
        vehicle_class: string;
        event_id: number;
    }>({
        name: '',
        vehicle_type: '',
        vehicle_class: '',
        event_id: 0,
    });
    const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);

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
        if (selectedTeamId == null) return;
        await updateTeam(selectedTeamId, teamData);
        setEditModalOpen(false);

        // Refresh team data
        if (teamId) {
            const updatedTeam = await fetchTeamById(Number(teamId));
            setTeamData(updatedTeam);
        }
    };

    // To open the modal for a specific team:
    const openEditModal = (team: Team) => {
        setEditTeamData(team);
        setSelectedTeamId(team.id);
        setEditModalOpen(true);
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
            <header className="mb-4 flex flex-row items-center justify-between">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                        Event {eventId} | {teamData?.name ?? 'loading name'}
                    </h1>
                </div>

                {teamData && (
                    <Button
                        className="w-[180px] rounded-md font-bold text-lg"
                        variant="contained"
                        onClick={() => openEditModal(teamData)}
                    >
                        Edit Team
                    </Button>
                )}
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
