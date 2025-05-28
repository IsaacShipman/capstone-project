import { fetchTeamById } from '../../handlers/TeamHandlers';
import React, { useEffect, useState } from 'react';
import { Team, TeamRaceData } from '../../types/Types';
import TextBox from './TextBox';

interface TeamSummaryProps {
    team: Team | undefined;
    totalRaces: number;
    averageEfficiency: number;
    bestRaceTime: number;
    totalScore: number;
    teamRaceData: TeamRaceData[] | null;
}

const TeamSummary: React.FC<TeamSummaryProps> = ({
    team,
    totalRaces,
    averageEfficiency,
    bestRaceTime,
    totalScore,
    teamRaceData,
}) => {
    function getAverageEfficiency(race: TeamRaceData[] | null): number {
        if (!race || race.length === 0) return 0;
        const totalPower = race.reduce((sum, data) => sum + (data.power || 0), 0);
        return Number((totalPower / race.length).toFixed(2));
    }

    function getRaceTime(raceData: TeamRaceData[] | null): number {
        if (!raceData || raceData.length === 0) return 0;
        const times = raceData.map((d) => new Date(d.time).getTime());
        return Number(((times[times.length - 1] - times[0])).toFixed(2));
    }

    const averageEfficiency = getAverageEfficiency(teamRaceData);
    const bestRaceTime = getRaceTime(teamRaceData);

    return (
        <div>
            {/* Show team data or loading message */}
            {team ? (
                <div className="flex flex-col gap-1 border-none rounded-lg">
                    <h1 className="text-xl text-[#2C3E50] dark:text-white font-extrabold">
                        Performance Summary
                    </h1>
                    <div className="flex flex-wrap">
                        <TextBox title="Event Races" text={String(totalRaces)}></TextBox>
                        <TextBox
                            title="Average Power"
                            text={averageEfficiency + 'W'}
                        ></TextBox>
                        <TextBox title="Best Race Time" text={String(bestRaceTime) + 's'}></TextBox>
                        <TextBox title="Total Score" text={String(totalScore)}></TextBox>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">
                        Loading...
                    </h1>
                </div>
            )}
        </div>
    );
};

export default TeamSummary;
