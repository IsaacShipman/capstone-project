import { useEffect, useState } from 'react';
import { Race, TeamRaceData } from '../../types/Types';
import { fetchSpecificRaceTeamDataById } from '../../handlers/TeamRaceDataHandlers';

interface RaceDetailsDashboardProps {
    raceData: Race;
}

const RaceDetailsDashboard: React.FC<RaceDetailsDashboardProps> = ({ raceData }) => {
    const [raceTeamData, setRaceTeamData] = useState<Record<number, TeamRaceData[] | null>>({});

    useEffect(() => {
        const fetchRaceData = async () => {
            const response = await fetchSpecificRaceTeamDataById(raceData.id);
            if (!response) {
                console.warn('No data found for race');
                return;
            }
            const newRaceData: Record<number, TeamRaceData[]> = {};
            Object.entries(response).forEach(([teamId, teamData]) => {
                newRaceData[Number(teamId)] = teamData as TeamRaceData[];
            });
            console.log(newRaceData);
            setRaceTeamData(newRaceData);
        };

        fetchRaceData();
    }, []);
    return (
        <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">
                Race {raceData.id} Details
            </h1>
            {/* Have list of total placement */}
        </div>
    );
};

export default RaceDetailsDashboard;
