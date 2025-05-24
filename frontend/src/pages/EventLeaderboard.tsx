import LeaderboardTabs from "../components/tabs/LeaderboardTabs";
import { useParams } from "react-router-dom";

export default function EventLeaderboard() {
    const { eventId } = useParams<{ eventId: string }>();

    return (
        <div className="flex-1 rounded-lg p-4 overflow-y-auto">
            <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300 mb-4">
                Event Leaderboard
            </h1>
            <LeaderboardTabs eventId={Number(eventId)} />
        </div>
    );
}