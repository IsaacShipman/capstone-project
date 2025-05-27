import { Score, TeamRaceData } from '../types/Types';
import { request } from './CentralHandler';

export const fetchDataByTeam = (teamId: number) =>
    request<Record<number, TeamRaceData[]>>(`/team-data/team/${teamId}/data`);

export const fetchDataByRace = (raceId: number) =>
    request<Record<number, TeamRaceData[]>>(`/team-data/race/${raceId}/data`);

export const fetchMaxEnergyUsage = (raceId: number, teamId: number) =>
    request<Score>(`/scores/${teamId}/${raceId}`);
