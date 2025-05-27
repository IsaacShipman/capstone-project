import { request } from './CentralHandler';
import { Score } from '../types/Types';

export const fetchScoresById = (teamId: number, raceId: number) =>
    request<Score[]>(`/scores/${teamId}/${raceId}`);
