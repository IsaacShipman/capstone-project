// hooks/useEventDetails.ts
import { useFetch } from './useFetch';
import {
    fetchEventById,
    fetchOngoingEventByAPI,
} from '../handlers/EventHandlers';

export function useEventDetails(eventId: number) {
    const {
        data: event,
        loading: eventLoading,
        isNotFound,
        refetch: refetchEvent,
    } = useFetch(() => fetchEventById(eventId), [eventId]);

    const {
        data: ongoingEvent,
        refetch: refetchOngoing,
    } = useFetch(() => fetchOngoingEventByAPI(), []);

    const isOngoing = ongoingEvent === eventId;

    return {
        event,
        eventLoading,
        isOngoing,
        refetchEvent,
        refetchOngoing,
        isNotFound,
    };
}
