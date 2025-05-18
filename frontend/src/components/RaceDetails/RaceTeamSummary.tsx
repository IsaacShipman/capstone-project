import { Race } from "../../types/Types";

interface RaceTeamSummaryProps {
    raceData: Race;
}

const RaceTeamSummary: React.FC<RaceTeamSummaryProps> = ({ raceData }) => {
    return (
        <div>
            <h2 className="text-2xl font-bold">Team Summary</h2>
            <p>Details about the team's performance will go here.</p>
        </div>
    );
}

export default RaceTeamSummary;