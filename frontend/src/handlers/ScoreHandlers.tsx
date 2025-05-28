import { request } from './CentralHandler';
import { Score } from '../types/Types';

import { Team, Race } from '../types/Types';

export const fetchScoresById = (teamId: number, raceId: number) =>
    request<Score[]>(`/scores/${raceId}/${teamId}`);

export const fetchScoresByRaceId = (raceId: number, filterNull: boolean = false) =>
    request<Score[]>(`/scores/${raceId}?filter_nulls=${filterNull}`);

export const calculateScoreForRace = async (teams: Team[], race: Race): Promise<Score[]> => {
    const scores = await fetchScoresByRaceId(race.id);
    return calculateScore(teams, scores, race);
};

export const calculateScoreForTeam = (
    teams: Team[],
    scores: Score[],
    race: Race,
    team: Team
): Score | undefined => {
    let maxTime = 0;
    let minTime = Number.MAX_VALUE;
    let maxEnergyConsumption = 0;
    let minEnergyConsumption = Number.MAX_VALUE;
    const vehicle_class = team.vehicle_class;
    scores.forEach((score) => {
        // If the current team's vehicle class does not match, skip the score
        const currentTeam = teams.find((t) => t.id === score.team_id);
        if (!currentTeam || currentTeam.vehicle_class !== vehicle_class) {
            return;
        }

        // If the current team is DNF or DQ, skip the score
        const statusMap = parseStatusToMap(currentTeam.race_status ?? '');
        // If the team is DNF or DQ for this race, return a score of 0
        if (statusMap[race.id] === 1 || statusMap[race.id] === 2) {
            return;
        }

        if (score.total_time > maxTime) maxTime = score.total_time;
        if (score.total_time < minTime) minTime = score.total_time;
        if (score.max_energy_consumption < minEnergyConsumption) {
            minEnergyConsumption = score.max_energy_consumption;
        }
        if (score.max_energy_consumption > maxEnergyConsumption) {
            maxEnergyConsumption = score.max_energy_consumption;
        }
    });

    const teamScore = scores.find((s) => s.team_id === team.id);
    if (!teamScore) {
        // If no score found for the team, return a default score object
        return undefined;
    }

    const statusMap = parseStatusToMap(team.race_status ?? '');
    // If the team is DNF or DQ for this race, return a score of 0
    if (statusMap[race.id] === 1 || statusMap[race.id] === 2) {
        return {
            ...teamScore,
            score: 0, // DNF or DQ score
        };
    }

    // Score calculation
    let score = 0;
    if (maxTime !== minTime) {
        score = ((maxTime - teamScore.total_time) / (maxTime - minTime)) * 75 + 25;
    } else {
        score = 100;
    }
    if (race.race_type === 'endurance') {
        if (maxEnergyConsumption !== minEnergyConsumption) {
            score +=
                ((maxEnergyConsumption - teamScore.max_energy_consumption) /
                    (maxEnergyConsumption - minEnergyConsumption)) *
                    75 +
                25;
        } else {
            score += 100;
        }
    }

    // Create a new score object, inheriting from the original
    const newScore: Score = {
        ...teamScore,
        score: Math.round(score * 100) / 100, // Round to 2 decimal places
    };

    return newScore;
};

export const calculateScore = (teams: Team[], scores: Score[], race: Race): Score[] => {
    if (!teams || teams.length === 0) {
        return [];
    }

    if (!scores || scores.length === 0) {
        return [];
    }

    const scored: Score[] = [];

    for (const team of teams) {
        const teamScore = calculateScoreForTeam(teams, scores, race, team);
        if (!teamScore) {
            // If no score was calculated for the team, skip it
            continue;
        }
        scored.push(teamScore);
    }

    return scored;
};

function parseStatusToMap(statusString: string): Record<number, number> {
    const map: Record<number, number> = {};
    statusString.split(",").forEach(entry => {
        const parts = entry.split(":");
        if (parts.length === 2) {
            const raceId = parts[0]?.trim();
            const status = parts[1]?.trim();
            if (raceId && status) {
                map[parseInt(raceId, 10)] = parseInt(status, 10);
            }
        }
    });
    return map;
}
