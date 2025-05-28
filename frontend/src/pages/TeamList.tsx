import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchTeamsByEventId } from '../handlers/TeamHandlers';
import TeamsView from '../components/ListView/TeamsView';
import BackButton from '../components/navigation/BackButton';
import { Team } from '../types/Types';
import { useFetch } from '../hooks/useFetch';
import Loading from '../components/Responses/Loading';
import NotFound from '../components/Responses/NotFound';

export default function TeamList() {
    const { eventId } = useParams<{ eventId: string }>();

    const {
        data: teams,
        loading: teamsLoading,
        isNotFound: isTeamsNotFound,
    } = useFetch(() => fetchTeamsByEventId(Number(eventId)), [eventId]);

    if (teamsLoading) {
        return <Loading />;
    }

    if (isTeamsNotFound || !teams) {
        return <NotFound itemType="Teams" route={`/events/${eventId}`} />;
    }

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none h-full">
            <header className="mb-4">
                <div className="flex flex-row items-center gap-x-2">
                    <BackButton route={`/events/${eventId}`} />
                    <h1 className="text-3xl font-extrabold text-[#2C3E50] dark:text-neutral-300">
                        Event {eventId} | Teams
                    </h1>
                </div>
            </header>

            <div className="overflow-y-auto h-[85vh]">
                <h1 className="font-bold text-lg ml-2 mt-2 dark:text-white">Participating Teams</h1>
                <div className="overflow-auto rounded-lg">
                    <TeamsView items={teams} />
                </div>
            </div>
        </div>
    );
}
