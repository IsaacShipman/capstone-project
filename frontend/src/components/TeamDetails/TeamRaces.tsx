import { Team } from "../../types/Types"
import EChartsReact from "echarts-for-react";
import { TeamRaceData } from "../../types/Types";


interface TeamRacesProps {
    team: Team | undefined;
    eventId: number;
    teamRaceData: Record<number, TeamRaceData | null>;
}

const TeamRaces: React.FC<TeamRacesProps> = ({ team, eventId, teamRaceData }) => {
    
    return (
        <div className="mt-4 mb-4">
            {/* Show team data or loading message */}
            {team ? (
                    <ul>
                        {team.races.map((race, index) => {
                            // If the race does not belong to this event, skip it
                            if (race.event_id != eventId) {
                                return null;
                            }
                            // If there is no data for the race, do not render the chart
                            console.log(team.races[0]);
                            if (!teamRaceData[race.id] || !teamRaceData[race.id]?.times) {
                                return (
                                    <li key={index} className="flex flex-col gap-2 border-2 border-[#F3F3F3] rounded-lg text-[#7b7e81] p-4 mt-4 mb-4">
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
                                <li key={index} className="flex flex-col gap-2 border-2 border-[#F3F3F3] rounded-lg text-[#7b7e81] p-4 mt-4 mb-4">
                                    <h1 className="text-2xl font-bold text-[#2C3E50]">{race.name}</h1>
                                    <EChartsReact
                                        option={option}
                                        style={{ height: "500px", width: "1000px" }}
                                    />
                                </li>
                            );
                        })}
                    </ul>
            ) : (
                <div className="flex flex-col gap-4">
                    <h1 className="text-2xl font-bold text-[#2C3E50]">Loading...</h1>
                </div>
            )}
        </div>
    )
}

export default TeamRaces;