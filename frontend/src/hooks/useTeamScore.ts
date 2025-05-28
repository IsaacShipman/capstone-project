import { useEffect, useState, useCallback } from 'react';
import { Race, Team, Score, TeamRaceData } from '../types/Types';
import { calculateScoreForRace } from '../handlers/ScoreHandlers';

export function useTeamScoreData(
    teamData: Team | null,
    teamRaceData: Record<number, TeamRaceData[]> | null,
    teams: Team[],
    races: Race[],
) {
    const [scores, setScores] = useState<Record<number, Score>>({});
    const [totalScore, setTotalScore] = useState<number>(0);

    const getScore = useCallback(async () => {  
        if (!teamData || !teamRaceData) return;

        let total = 0;
        const scoreMap: Record<number, Score> = {};

        for (const race of races) {
            const calculated = await calculateScoreForRace(teams, race);

            if (calculated && calculated.length > 0) {
                const teamScore = calculated.find((s) => s.team_id === teamData.id);

                if (teamScore && teamScore.score !== undefined) {
                    scoreMap[race.id] = teamScore;
                    total += teamScore.score;
                } else {
                    scoreMap[race.id] = {
                        team_id: teamData.id,
                        race_id: race.id,
                        max_energy_consumption: 0,
                        total_time: 0,
                        max_power: 0,
                        score: 0,
                    };
                }
            }
        }

        setScores(scoreMap);
        setTotalScore(total);
    }, [teamData, teamRaceData, teams, races]);

    useEffect(() => {
        getScore();
    }, [getScore]);

    return { scores, totalScore, refetch: getScore };
}
