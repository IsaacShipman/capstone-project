import { data } from "react-router-dom";
import { Team } from "../../types/Types"
import EChartsReact from "echarts-for-react";


interface TeamRacesProps {
    team: Team | undefined;
}

const TeamRaces: React.FC<TeamRacesProps> = ({ team }) => {
    const sampleVoltageData = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const sampleCurrentData = [12, 22, 31, 47, 60, 45, 31, 22, 15, 7];
    const samplePowerData = sampleVoltageData.map((v, i) => v * sampleCurrentData[i]);
    const sampleTimeData = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    return (
        <div>
            {/* Show team data or loading message */}
            {team ? (
                <div className="flex flex-col gap-2">
                    <ul className="divide-y divide-gray-300">
                        {team.races.map((race, index) => {
                            const option = {
                                title: {
                                    text: race.name,
                                },
                                tooltip: {},
                                legend: {
                                    data: ["Voltage (V)", "Current (A)", "Power (W)"],
                                },
                                xAxis: {
                                    data: sampleTimeData,
                                },
                                yAxis: {},
                                series: [
                                    {
                                        name: "Voltage (V)",
                                        type: "line",
                                        data: sampleVoltageData,
                                        sampling: "average",
                                    },
                                    {
                                        name: "Current (A)",
                                        type: "line",
                                        data: sampleCurrentData,
                                        sampling: "average",
                                    },
                                    {
                                        name: "Power (W)",
                                        type: "line",
                                        data: samplePowerData,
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