import { useEffect, useState } from 'react';
import { fetchScoresById } from '../handlers/ScoreHandlers';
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
                    const promises = teams.map((team) =>
                        fetchScoresById(team.id, race.id).then((res) => res ?? [])
                    );
                    const results = await Promise.all(promises);
                    const allScores = results.flat().filter(Boolean);

                    // Calculate max and min time
                    let maxTime = 0;
                    let minTime = Number.MAX_VALUE;
                    allScores.forEach((score) => {
                        if (score.total_time > maxTime) maxTime = score.total_time;
                        if (score.total_time < minTime) minTime = score.total_time;
                    });

                    const scored: Score[] = [];

                    for (const team of teams) {
                        const teamScore = allScores.find((s) => s.team_id === team.id);
                        if (!teamScore) {
                            if (!summaryMap[team.id]) {
                                summaryMap[team.id] = {
                                    team_id: team.id,
                                    score: 0,
                                    min_time: Infinity,
                                    min_energy_consumption: Infinity,
                                };
                            }
                            continue;
                        }

                        let timeScore = maxTime !== minTime
                            ? ((maxTime - teamScore.total_time) / (maxTime - minTime)) * 75 + 25
                            : 100;

                        if (summaryMap[team.id]) {
                            summaryMap[team.id].score += timeScore;
                            summaryMap[team.id].min_time = Math.min(summaryMap[team.id].min_time, teamScore.total_time);
                            summaryMap[team.id].min_energy_consumption = Math.min(summaryMap[team.id].min_energy_consumption, teamScore.max_energy_consumption);
                        } else {
                            summaryMap[team.id] = {
                                team_id: team.id,
                                score: timeScore,
                                min_time: teamScore.total_time,
                                min_energy_consumption: teamScore.max_energy_consumption,
                            };
                        }

                        scored.push({ ...teamScore, timeScore });
                    }

                    scoresData[race.id] = scored;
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
