import { request } from './CentralHandler';
import { Event, EventDraft } from '../types/Types';

export const fetchEvents = () => request<Event[]>('/events/');

export const fetchEventById = (id: number | null) => request<Event>(`/events/${id}`);

export const fetchOngoingEventByAPI = () => request<number>('/events/getOnGoing');

export const startEvent = (eventId: number) =>
    request<number>(`/events/setOnGoing/${eventId}`, { method: 'POST' });

export const stopEvent = () => request<void>('/events/setOnGoing', { method: 'DELETE' });

export const createEvent = (eventData: EventDraft) =>
    request<Event>('/events/', {
        method: 'POST',
        body: JSON.stringify(eventData),
    });

export const deleteEvent = (eventId: number) =>
    request<void>(`/events/${eventId}`, { method: 'DELETE' });

export const editEvent = (eventId: number, eventData: EventDraft) =>
    request<Event>(`/events/${eventId}`, {
        method: 'PUT',
        body: JSON.stringify(eventData),
    });
