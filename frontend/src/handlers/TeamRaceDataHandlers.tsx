export const fetchAllTeamRaceDataById = async (teamId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/team-data/team/${teamId}/data`);
        if (!response.ok) {
            throw new Error('Failed to fetch team data');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching team data:', error);
    }
};

export const fetchSpecificTeamRaceDataById = async (
    teamId: number,
    raceId: number
): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/team-data/${teamId}/${raceId}/data`);
        if (!response.ok) {
            throw new Error('Failed to fetch team data');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching team data:', error);
    }
};

export const fetchSpecificRaceTeamDataById = async (raceId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/team-data/race/${raceId}/data`);
        if (!response.ok) {
            throw new Error('Failed to fetch race data');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching race data:', error);
    }
};

export const fetchMaxEnergyUsage = async (raceId: number, teamId: number): Promise<any> => {
    try {
        const response = await fetch(`http://localhost:8000/scores/${teamId}/${raceId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch race data');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching race data:', error);
    }
};


