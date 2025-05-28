import { useParams } from 'react-router-dom';
import TeamDetailTabs from '../components/tabs/TeamDetailTabs';
import EditTeamModal from '../components/Modal/EditTeamModal';
import BackButton from '../components/navigation/BackButton';
import { updateTeam } from '../handlers/TeamHandlers';
import { useTeamFormModal } from '../hooks/useTeamForm';
import { useFetch } from '../hooks/useFetch';
import { fetchTeamById } from '../handlers/TeamHandlers';
import { fetchDataByTeam } from '../handlers/TeamRaceDataHandlers';
import NotFound from '../components/Responses/NotFound';
import Loading from '../components/Responses/Loading';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{
        eventId: string | undefined;
        teamId: string | undefined;
    }>();

    const teamIdNumber = Number(teamId);

    const {
        data: teamData,
        loading: teamLoading,
        refetch: refetchTeam,
        isNotFound,
    } = useFetch(() => fetchTeamById(teamIdNumber), [teamId]);

    const { data: teamRaceData, loading: raceLoading } = useFetch(
        () => fetchDataByTeam(teamIdNumber),
        [teamId, teamData]
    );

    const {
        isOpen: editModalOpen,
        openModal: openEditModal,
        closeModal: closeEditModal,
        formData: editTeamData,
        handleInputChange: handleEditInputChange,
    } = useTeamFormModal({
        name: '',
        vehicle_type: '',
        vehicle_class: '',
        event_id: Number(eventId),
    });

    const handleEditTeam = async () => {
        if (!teamId) return;
        try {
            await updateTeam(Number(teamId), editTeamData);
            refetchTeam();
        } catch (err) {
            console.error('Failed to update team', err);
        }
        closeEditModal();
    };

    if (teamLoading || raceLoading) {
        return <Loading />;
    }

    if (isNotFound || !teamData) {
        return <NotFound itemType="Team" route={`/events/${eventId}`} />;
    }

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4 flex flex-row items-center justify-between">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300 whitespace-nowrap">
                        Event {eventId} | {teamData.name}
                    </h1>
                </div>
                <button
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-1 sm:px-2 md:px-3 rounded"
                    onClick={() => openEditModal(teamData)}
                >
                    Edit Team
                </button>
            </header>

            <TeamDetailTabs
                key={teamId}
                eventId={Number(eventId)}
                teamData={teamData}
                teamRaceData={teamRaceData}
            />

            <EditTeamModal
                isOpen={editModalOpen}
                onClose={closeEditModal}
                onEdit={handleEditTeam}
                teamData={editTeamData}
                onInputChange={handleEditInputChange}
            />
        </div>
    );
}
