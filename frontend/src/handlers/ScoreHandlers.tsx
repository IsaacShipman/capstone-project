import { request } from './CentralHandler';
import { Score } from '../types/Types';

export const fetchScoresById = (teamId: number, raceId: number) =>
    request<Score[]>(`/scores/${raceId}/${teamId}`);

export const fetchScoresByRaceId = (raceId: number, filterNull: boolean) =>
    request<Score[]>(`/scores/${raceId}?filter_nulls=${filterNull}`);
