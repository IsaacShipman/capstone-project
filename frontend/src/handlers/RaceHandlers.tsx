import { request } from './CentralHandler';
import { Race } from '../types/Types';

export const fetchRaces = (eventId: number) =>
    request<Race[]>(`/races/?event_id=${eventId}`);

export const fetchRacesByEventId = (eventId: number) =>
    request<Race[]>(`/races/event/${eventId}`);

export const fetchRaceById = (eventId: number, raceId: number) =>
    request<Race>(`/races/${raceId}/?event_id=${eventId}`);
