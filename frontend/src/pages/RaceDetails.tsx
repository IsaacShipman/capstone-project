import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchRaceById } from '../handlers/RaceHandlers';
import { Race, Team } from '../types/Types';
import { fetchTeams } from '../handlers/TeamHandlers';
import RaceDetailTabs from '../components/RaceDetails/RaceDetailTabs';

const RaceDetails = () => {
    const { eventId, raceId } = useParams<{ eventId: string; raceId: string }>();
    const [raceData, setRaceData] = useState<Race>();
    const [teamData, setTeamData] = useState<Team[]>([]);

    useEffect(() => {
        const loadRaceDetails = async () => {
            try {
                const fetchedRace = await fetchRaceById(Number(eventId), Number(raceId));
                setRaceData(fetchedRace);
            } catch (error) {
                console.error('Failed to fetch race details:', error);
            }
        };

        const loadTeamDetails = async () => {
            try {
                const fetchedTeams = await fetchTeams(Number(eventId));
                setTeamData(fetchedTeams);
            } catch (error) {
                console.error('Failed to fetch team details:', error);
            }
        };

        loadRaceDetails();
        loadTeamDetails();
    }, [eventId, raceId]);

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">
                    Event {eventId} | Race {raceId} Details
                </h1>
            </header>
            {raceData && teamData ? (
                <RaceDetailTabs eventId={Number(eventId)} raceData={raceData} teamData={teamData} />
            ) : (
                <div className="flex flex-col gap-4">
                    <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
                </div>
            )}
        </div>
    );
};

export default RaceDetails;
