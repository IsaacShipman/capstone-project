import { fetchTeamById } from "../../handlers/TeamHandlers";
import React, { useEffect, useState } from "react";
import { Team } from "../../types/Types";

interface TeamSummaryProps {
    team: Team | undefined;
}

const TeamSummary: React.FC<TeamSummaryProps> = ({ team }) => {
    return (
        <div className="flex flex-col flex-1 p-3 px-6 bg-white text-black rounded-lg shadow-md max-w-[30vw] h-full">
            {/* Show team data or loading message */}
            {team ? (
                <div className="flex flex-col gap-2">
                    <h1 className="text-2xl font-bold text-[#2C3E50]">{team.name}</h1>
                    <div className="flex flex-col gap-1 text-[#7b7e81]">
                        <h2 className="text-md">Team ID: {team.id}</h2>
                        <h2>List remaining details here...</h2>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
                </div>
            )}
        </div>
    );
}

export default TeamSummary;