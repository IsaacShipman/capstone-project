import { fetchTeamById } from "../../handlers/TeamHandlers";
import React, { useEffect, useState } from "react";
import { Team } from "../../types/Types";

interface TeamSummaryProps {
    team: Team | undefined;
}

const TeamSummary: React.FC<TeamSummaryProps> = ({ team }) => {
    console.log("Found team:", team);
    return (
        <div>
            {/* Show team data or loading message */}
            {team ? (
                <div className="flex flex-col gap-2">
                    <h1 className="text-2xl font-bold text-[#2C3E50]">Team Name: {team.name}</h1>
                    <div className="flex flex-col gap-1 text-[#7b7e81]">
                        <h2 className="text-md">Team ID: {team.id}</h2>
                        <h2>Vehicle Class: {team.vehicle_class}</h2>
                        <h2>Vehicle Type: {team.vehicle_type}</h2>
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