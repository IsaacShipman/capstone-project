import ResultsTabs from "../components/tabs/ResultsTabs";
import { useEffect, useState } from "react";

export default function Result() {
    interface Team {
        id: number;
        name: string;
        points: number;
    }
    
    interface Rank {
        raceId: number;
        name: string;
        teams: Team[];
    }
    
    const [ranks, setRanks] = useState<Rank[]>([]);
    useEffect(() => {
        setRanks([
            {
                raceId: 0,
                name: "Overall Standing",
                teams: [
                    { id: 1, name: "Team A", points: 90 },
                    { id: 2, name: "Team B", points: 80 },
                ],
            },
            {
                raceId: 1,
                name: "Race 1",
                teams: [
                    { id: 1, name: "Team A", points: 90 },
                    { id: 2, name: "Team B", points: 80 },
                ],
            },
            {
                raceId: 2,
                name: "Race 2",
                teams: [
                    { id: 1, name: "Team A", points: 85 },
                    { id: 2, name: "Team B", points: 75 },
                ],
            },
        ]);
    }, []);

    return (
        <div>
            <h1>Result Page</h1>
            <p>This is the result page of the application.</p>
            <ResultsTabs ranks={ranks} />
        </div>
    );
}