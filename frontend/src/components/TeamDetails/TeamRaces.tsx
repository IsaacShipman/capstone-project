import { data } from "react-router-dom";
import { Team } from "../../types/Types"
import EChartsReact from "echarts-for-react";
import { useEffect, useState } from 'react';
import { fetchTeamRaceDataById } from "../../handlers/TeamRaceDataHandlers";
import { teamRaceData } from "../../types/Types";


interface TeamRacesProps {
    team: Team | undefined;
    eventId: number;
}

const TeamRaces: React.FC<TeamRacesProps> = ({ team, eventId }) => {

    const [teamRaceData, setTeamRaceData] = useState<Record<number, teamRaceData | null>>({});

    useEffect(() => {
        const fetchAllRaces = async () => {
            if (!team) return;
    
            const newRaceData: Record<number, teamRaceData | null> = {};
    
            for (const race of team.races) {
                const data = await fetchTeamRaceDataById(eventId, team.id, race.id);
                // parse the dates to timestamps
                if (data && data.times) {
                    data.times = data.times.map((time: string) => new Date(time).getTime().toString());
                    // Set the first timestamp to 0 and the rest to the difference from the first timestamp
                    const firstTimestamp = parseInt(data.times[0]);
                    data.times = data.times.map((time: string) => (parseInt(time) - firstTimestamp).toString());
                    // Change to seconds
                    data.times = data.times.map((time: string) => (parseInt(time) / 1000).toString());
                }
                newRaceData[race.id] = data ?? null;
            }
    
            setTeamRaceData(newRaceData);
        };
    
        fetchAllRaces();
    }, [team]);
    
    return (
        <div>
            {/* Show team data or loading message */}
            {team ? (
                <div className="flex flex-col gap-2">
                    <ul className="divide-y divide-gray-300">
                        {team.races.map((race, index) => {
                            // If the race does not belong to this event, skip it
                            // if (race.event_id != eventId) {
                            //     return null;
                            // }
                            // If there is no data for the race, do not render the chart
                            console.log(team.races[0]);
                            if (!teamRaceData[race.id] || !teamRaceData[race.id]?.times) {
                                return (
                                    <li key={index} className="py-4">
                                        <h1 className="text-2xl font-bold text-[#2C3E50]">{race.name}</h1>
                                        <h1 className="text-1.5xl text-[#2C3E50]">No available data for this race</h1>
                                    </li>
                                );
                            }
                            const option = {
                                title: {},
                                tooltip: {},
                                legend: {
                                    data: ["Voltage (V)", "Current (A)", "Power (W)"],
                                },
                                xAxis: {
                                    data: teamRaceData[race.id]?.times || [],
                                },
                                yAxis: {},
                                series: [
                                    {
                                        name: "Voltage (V)",
                                        type: "line",
                                        data: teamRaceData[race.id]?.voltages || [],
                                        sampling: "average",
                                    },
                                    {
                                        name: "Current (A)",
                                        type: "line",
                                        data: teamRaceData[race.id]?.currents || [],
                                        sampling: "average",
                                    },
                                    {
                                        name: "Power (W)",
                                        type: "line",
                                        data: teamRaceData[race.id]?.powers || [],
                                        sampling: "average",
                                    },
                                ],
                                dataZoom: [
                                    { type: 'inside' },
                                    { type: 'slider', show: true, xAxisIndex: [0] }
                                ]
                            };
                            return (
                                <li key={index} className="py-4">
                                    <h1 className="text-2xl font-bold text-[#2C3E50]">{race.name}</h1>
                                    <EChartsReact
                                        option={option}
                                        style={{ height: "500px", width: "1000px" }}
                                    />
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
                </div>
            )}
        </div>
    )
}

export default TeamRaces;