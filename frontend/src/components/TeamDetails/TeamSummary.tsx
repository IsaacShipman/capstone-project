import { fetchTeamById } from '../../handlers/TeamHandlers';
import React, { useEffect, useState } from 'react';
import { Team } from '../../types/Types';
import TextBox from './TextBox';

interface TeamSummaryProps {
    team: Team | undefined;
    totalRaces: number;
    averageEfficiency: number;
    bestRaceTime: number;
}

const TeamSummary: React.FC<TeamSummaryProps> = ({
    team,
    totalRaces,
    averageEfficiency,
    bestRaceTime,
}) => {
    return (
        <div>
            {/* Show team data or loading message */}
            {team ? (
                <div className="flex flex-col gap-1 border-2 border-[#F3F3F3] dark:border-none rounded-lg p-4">
                    <h1 className="text-3xl text-[#2C3E50] dark:text-white font-extrabold mt-4 mb-4">
                        Performance Summary
                    </h1>
                    <div className="flex flex-wrap">
                        <TextBox title="Event Races" text={String(totalRaces)}></TextBox>
                        <TextBox
                            title="Average Efficiency"
                            text={String(averageEfficiency * 100) + '%'}
                        ></TextBox>
                        <TextBox title="Best Race Time" text={String(bestRaceTime) + 's'}></TextBox>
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
