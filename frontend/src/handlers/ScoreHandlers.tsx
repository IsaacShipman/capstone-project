import { Team, Score, Race } from "../types/Types";

export const fetchScoresById = async (teamId: number, raceId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/scores/${teamId}/${raceId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch Scores');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching Race:', error);
        return null;
    }
};

export const calculateScoreForRace = async (teams: Team[], race: Race): Promise<Score[]> => {
    // Get scores for all teams in race
    const scores: Score[] = [];
    for (const team of teams) {
        const score = await fetchScoresById(team.id, race.id);
        if (score) {
            scores.push(score);
        }
    }
    // Calculate scores based on the fetched data
    return calculateScore(teams, scores, race);
}

export const calculateScore = (teams: Team[], scores: Score[], race: Race): Score[] => {
    let maxTime = 0;
    let minTime = Number.MAX_VALUE;
    let maxEnergyConsumption = 0;
    let minEnergyConsumption = Number.MAX_VALUE;
    scores.forEach(score => {
        if (score.total_time > maxTime) maxTime = score.total_time;
        if (score.total_time < minTime) minTime = score.total_time;
        if (score.max_energy_consumption < minEnergyConsumption) {
            minEnergyConsumption = score.max_energy_consumption;
        }
        if (score.max_energy_consumption > maxEnergyConsumption) {
            maxEnergyConsumption = score.max_energy_consumption;
        }
    });

    const scored: Score[] = [];

    for (const team of teams) {
        const teamScore = scores.find(s => s.team_id === team.id);
        if (!teamScore) {
            continue;
        }

        // Score calculation
        let score = 0;
        if (maxTime !== minTime) {
            score = ((maxTime - teamScore.total_time) / (maxTime - minTime)) * 75 + 25;
        } else {
            score = 100;
        }
        if (race.race_type === "endurance") {
            if (maxEnergyConsumption !== minEnergyConsumption) {
                score += ((maxEnergyConsumption - teamScore.max_energy_consumption) / (maxEnergyConsumption - minEnergyConsumption)) * 75 + 25;
            } else {
                score += 100;
            }
        }

        // Create a new score object, inheriting from the original
        const newScore: Score = {
            ...teamScore,
            score: Math.round(score * 100) / 100, // Round to 2 decimal places
        };

        scored.push(newScore);
    }

    console.log("Scored Teams:", scored);

    return scored;
}