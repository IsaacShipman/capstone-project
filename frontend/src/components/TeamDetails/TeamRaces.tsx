import { Team } from "../../types/Types"
import EChartsReact from "echarts-for-react";
import { Race, TeamRaceData } from "../../types/Types";
import TextBox from "./TextBox";


interface TeamRacesProps {
    team: Team | undefined;
    eventId: number;
    teamRaceData: Record<number, TeamRaceData | null>;
}

const TeamRaces: React.FC<TeamRacesProps> = ({ team, eventId, teamRaceData }) => {
    function getAverageEfficiency(race: TeamRaceData | null): number {
        return 1;
    }

    function getRaceTime(race: TeamRaceData | null): number {
        if (!race) {
            return 0;
        }
        return Number(race.times[race.times.length - 1]) - Number(race.times[0]);
    }

    function calculateTotalWork(race: TeamRaceData | null): string {
        const time = (race?.times || []).map(Number);
        const power = (race?.powers || []).map(Number);
        let totalWork = 0;

        for (let i = 1; i < time.length; i++) {
            const deltaT = time[i] - time[i - 1];
            const avgPower = (power[i] + power[i - 1]) / 2;
            totalWork += avgPower * deltaT;
        }

        return totalWork.toFixed(1);
    }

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
                                <div className="grid grid-cols-3 items-center w-full mb-6">
                                    <h1 className="text-2xl font-bold text-[#2C3E50] text-left">{race.name}</h1>
                                    <h1 className="text-2xl font-bold text-[#2C3E50] text-center">Total Score: {"100"}</h1>
                                </div>
                                <EChartsReact
                                    option={option}
                                    style={{ height: "550px", width: "100%" }}
                                    className="mx-auto"
                                />
                                <div className="flex flex-wrap items-start text-[#2C3E50] gap-4">
                                    <TextBox title="Race Type" text={race.race_type} gap="gap-2" fontSize="" />
                                    <TextBox title="Average Efficiency" text={String(getAverageEfficiency(teamRaceData[race.id]) * 100) + "%"} gap="gap-2" fontSize="" />
                                    <TextBox title="Complete Time" text={String(getRaceTime(teamRaceData[race.id])) + "s"} gap="gap-2" fontSize="" />
                                    <TextBox title="Total Power Consumption" text={calculateTotalWork(teamRaceData[race.id]) + "J"} gap="gap-2" fontSize="" />
                                </div>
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