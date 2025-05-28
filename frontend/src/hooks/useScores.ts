import { useEffect, useState } from 'react';
import { calculateScoreForRace, fetchScoresById } from '../handlers/ScoreHandlers';
import { Race, Team, Score, ScoreSummary } from '../types/Types';

type UseScoringDataResult = {
    scores: Record<number, Score[]>;
    scoreSummaries: ScoreSummary[];
    scoresLoading: boolean;
    scoresNotFound: Error | null;
};

export function useScoringData(races: Race[], teams: Team[]): UseScoringDataResult {
    const [scores, setScores] = useState<Record<number, Score[]>>({});
    const [scoreSummaries, setScoreSummaries] = useState<ScoreSummary[]>([]);
    const [scoresLoading, setLoading] = useState<boolean>(false);
    const [scoresNotFound, setError] = useState<Error | null>(null);

    useEffect(() => {
        const getScoresData = async () => {
            setLoading(true);
            setError(null);

            try {
                const scoresData: Record<number, Score[]> = {};
                const summaryMap: Record<number, ScoreSummary> = {};

                for (const race of races) {
                    const promises = calculateScoreForRace(teams, race);
                    const raceScores = await promises;
    
                    scoresData[race.id] = raceScores;
                    raceScores.forEach((teamScore) => {
                        if (!summaryMap[teamScore.team_id]) {
                            summaryMap[teamScore.team_id] = {
                                team_id: teamScore.team_id,
                                score: 0,
                                min_time: Infinity,
                                min_energy_consumption: Infinity,
                            };
                        }
                        summaryMap[teamScore.team_id].score += teamScore.score ?? 0;
                        summaryMap[teamScore.team_id].min_time = Math.min(
                            summaryMap[teamScore.team_id].min_time,
                            teamScore.total_time
                        );
                        summaryMap[teamScore.team_id].min_energy_consumption = Math.min(
                            summaryMap[teamScore.team_id].min_energy_consumption,
                            teamScore.max_energy_consumption
                        );
                    });
                }

                setScores(scoresData);
                setScoreSummaries(Object.values(summaryMap));
            } catch (err) {
                setError(err as Error);
            } finally {
                setLoading(false);
            }
        };

        if (races.length > 0 && teams.length > 0) {
            getScoresData();
        }
    }, [races, teams]);

    return {
        scores,
        scoreSummaries,
        scoresLoading,
        scoresNotFound,
    };
}
