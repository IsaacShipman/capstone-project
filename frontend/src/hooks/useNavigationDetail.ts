// hooks/useEventDetails.ts
import { useFetch } from './useFetch';
import { fetchEvents } from '../handlers/EventHandlers';
import { fetchRaces } from '../handlers/RaceHandlers';
import { fetchTeams } from '../handlers/TeamHandlers';
import { EventWithTeamsRaces, Race, Team, Event } from '../types/Types';
import { useMemo } from 'react';

export function useNavigationDetails() {
    const {
        data: events,
        loading: eventsLoading,
        error: eventError,
        isNotFound,
        refetch: refetchEvent,
    } = useFetch(() => fetchEvents(), []);

    const {
        data: races,
        loading: racesLoading,
        error: raceError,
        refetch: refetchRaces,
    } = useFetch(() => fetchRaces(), []);

    const {
        data: teams,
        loading: teamsLoading,
        error: teamError,
        refetch: refetchTeams,
    } = useFetch(() => fetchTeams(), []);


    const combined: EventWithTeamsRaces[] | null = useMemo(() => {
        if (!events || !races || !teams) return null;

        return events.map((event: Event) => ({
            ...event,
            races: races.filter((race: Race) => race.event_id === event.id),
            teams: teams.filter((team: Team) => team.event_id === event.id),
        }));
    }, [events, races, teams]);

    return {
        events: combined,
        loading: eventsLoading || racesLoading || teamsLoading,
        error: eventError || raceError || teamError,
        refetchEvent,
        refetchRaces,
        refetchTeams,
        isNotFound,
    };
}
