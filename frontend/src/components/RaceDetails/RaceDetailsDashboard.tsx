import { Race } from "../../types/Types";

interface RaceDetailsDashboardProps {
    raceData: Race;
}

const RaceDetailsDashboard: React.FC<RaceDetailsDashboardProps> = ({ raceData }) => {
    return (
        <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold text-[#2C3E50]">Race {raceData.id} Details</h1>
        </div>
    );
}

export default RaceDetailsDashboard;