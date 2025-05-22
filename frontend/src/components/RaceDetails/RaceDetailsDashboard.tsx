import { useEffect, useState } from 'react';
import { Race, TeamRaceData } from '../../types/Types';
import { fetchSpecificRaceTeamDataById } from '../../handlers/TeamRaceDataHandlers';
import { useTheme } from '@mui/material';

interface RaceDetailsDashboardProps {
    raceData: Race;
}

const RaceDetailsDashboard: React.FC<RaceDetailsDashboardProps> = ({ raceData }) => {
    const [raceTeamData, setRaceTeamData] = useState<Record<number, TeamRaceData[] | null>>({});
    const theme = useTheme();

    const renderTrack = (raceType: string) => {
        switch (raceType) {
            case 'endurance':
                return (
                    <img
                        src={'/enduranceTrack.svg'}
                        alt="Endurance Track"
                        className="w-full h-full object-contain"
                        style={{
                            filter:
                                theme.palette.mode === 'dark' ? 'invert(1) brightness(2)' : 'none',
                        }}
                    />
                );
            case 'drag':
                return (
                    <img
                        src={'/dragTrack.svg'}
                        alt="Drag Track"
                        className="w-full h-full object-contain"
                        style={{
                            filter:
                                theme.palette.mode === 'dark' ? 'invert(1) brightness(2)' : 'none',
                        }}
                    />
                );
            case 'agility':
                return (
                    <img
                        src={'/agilityTrack.svg'}
                        alt="Agility Track"
                        className="w-full h-full object-contain"
                        style={{
                            filter:
                                theme.palette.mode === 'dark' ? 'invert(1) brightness(2)' : 'none',
                        }}
                    />
                );
            default:
                return (
                    <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">
                        Unknown Track: {raceType}
                    </h1>
                );
        }
    };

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
        <div className="flex flex-col gap-4 h-full">
            <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">
                Race {raceData.id} Details
            </h1>
            <div className="flex flex-row gap-2 w-full h-full justify-between">
                <div className="flex-1 border-neutral-600 border-2"></div>
                <div className="shadow-md block rounded-lg overflow-hidden relative w-[30vw] min-w-[200px] max-w-[400px] h-[20vh] min-h-[120px] border-neutral-600 border-2">
                    <div className="absolute inset-0 flex items-center justify-center">
                        {renderTrack(raceData.race_type)}
                    </div>
                </div>
            </div>

            {/* Have list of total placement */}
        </div>
    );
};

export default RaceDetailsDashboard;
