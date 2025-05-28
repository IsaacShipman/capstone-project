import { request } from './CentralHandler';
import { Team, TeamDraft } from '../types/Types';

export const fetchTeams = () =>
    request<Team[]>('/teams/');

export const fetchTeamsByEventId = (eventId: number) =>
    request<Team[]>(`/teams/?event_id=${eventId}`);

export const fetchTeamById = (id: number) =>
    request<Team>(`/teams/${id}`);

export const createTeam = (teamData: TeamDraft) =>
    request<Team>('/teams/', {
        method: 'POST',
        body: JSON.stringify(teamData),
    });

export const updateTeam = (
    teamId: number,
    teamData: TeamDraft
) =>
    request<Team>(`/teams/${teamId}`, {
        method: 'PUT',
        body: JSON.stringify(teamData),
    });

