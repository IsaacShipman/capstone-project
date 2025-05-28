import { request } from './CentralHandler';
import { Race, RaceDraft } from '../types/Types';

export const fetchRaces = () => request<Race[]>(`/races/`);

export const fetchRacesByEventId = (eventId: number) =>
    request<Race[]>(`/races/?event_id=${eventId}`);

export const fetchRaceById = (eventId: number, raceId: number) =>
    request<Race>(`/races/${raceId}/?event_id=${eventId}`);

export const createRace = (raceDraft: RaceDraft) =>
    request<Race>(`/races/`, {
        method: 'POST',
        body: JSON.stringify(raceDraft),
    });
