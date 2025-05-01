import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import TeamSummary from '../components/TeamDetails/TeamSummary';
import { Team } from '../types/Types';
import { fetchTeamById } from '../handlers/TeamHandlers';
import TeamDetailTabs from '../components/tabs/TeamDetailTabs';

export default function TeamDetail() {
    const { eventId, teamId } = useParams<{ eventId: string | undefined; teamId: string | undefined }>();

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId} | Team {teamId} Details</h1>
            </header>
            {eventId && teamId ? (
                <TeamDetailTabs eventId={eventId} teamId={teamId} />
            ) : (
                <p className="text-red-500">Invalid event or team ID</p>
            )}
        </div>
    );
}
