import { Team } from '../../types/Types';
import EChartsReact from 'echarts-for-react';
import { TeamRaceData } from '../../types/Types';
import TextBox from './TextBox';

interface TeamRacesProps {
    team: Team | undefined;
    eventId: number;
    teamRaceData: Record<number, TeamRaceData[] | null>;
}

const TeamRaces: React.FC<TeamRacesProps> = ({ team, teamRaceData }) => {
    function getAverageEfficiency(raceData: TeamRaceData[] | undefined): number {
        // TODO: implement
        return 1;
    }

    function getRaceTime(raceData: TeamRaceData[] | undefined): number {
        if (!raceData || raceData.length === 0) return 0;
        const times = raceData.map((d) => new Date(d.time).getTime() / 1000);
        return times[times.length - 1] - times[0];
    }

    function calculateTotalWork(raceData: TeamRaceData[] | undefined): string {
        if (!raceData || raceData.length < 2) return '0.0';
        let totalWork = 0;
        for (let i = 1; i < raceData.length; i++) {
            const deltaT =
                (new Date(raceData[i].time as string).getTime() -
                    new Date(raceData[i - 1].time as string).getTime()) /
                1000;
            const avgPower = (Number(raceData[i].power) + Number(raceData[i - 1].power)) / 2;
            totalWork += avgPower * deltaT;
        }
        return totalWork.toFixed(1);
    }

    return (
        <div className="mt-4 mb-4">
            {team ? (
                <ul>
                    {Object.entries(teamRaceData).map(([raceId, raceData], index) => {
                        if (!raceData || raceData.length === 0) {
                            return (
                                <li
                                    key={raceId}
                                    className="flex flex-col gap-2 border-2 border-[#F3F3F3] rounded-lg text-[#7b7e81] p-4 mt-4 mb-4"
                                >
                                    <h1 className="text-2xl font-bold text-[#2C3E50]">
                                        Race ID: {raceId}
                                    </h1>
                                    <h1 className="text-1.5xl text-[#2C3E50]">
                                        No available data for this race
                                    </h1>
                                </li>
                            );
                        }

                        if (raceData.length === 1) {
                            return (
                                <li
                                    key={raceId}
                                    className="flex flex-col gap-2 border-2 border-[#F3F3F3] rounded-lg text-[#7b7e81] p-4 mt-4 mb-4"
                                >
                                    <h1 className="text-2xl font-bold text-[#2C3E50]">
                                        Race ID: {raceId}
                                    </h1>
                                    <h1 className="text-1.5xl text-[#2C3E50]">
                                        TEAM DID NOT START
                                    </h1>
                                </li>
                            );
                        }

                        const times = raceData.map((d) => d.time);
                        const voltages = raceData.map((d) => d.voltage);
                        const currents = raceData.map((d) => d.current);
                        const powers = raceData.map((d) => d.power);

                        const option = {
                            title: {},
                            tooltip: {},
                            legend: {
                                data: ['Voltage (V)', 'Current (A)', 'Power (W)'],
                            },
                            xAxis: {
                                data: times,
                            },
                            yAxis: {},
                            series: [
                                {
                                    name: 'Voltage (V)',
                                    type: 'line',
                                    data: voltages,
                                    sampling: 'average',
                                },
                                {
                                    name: 'Current (A)',
                                    type: 'line',
                                    data: currents,
                                    sampling: 'average',
                                },
                                {
                                    name: 'Power (W)',
                                    type: 'line',
                                    data: powers,
                                    sampling: 'average',
                                },
                            ],
                            dataZoom: [
                                { type: 'inside' },
                                { type: 'slider', show: true, xAxisIndex: [0] },
                            ],
                        };

                        return (
                            <li
                                key={raceId}
                                className="flex flex-col gap-2 border-2 border-[#F3F3F3] rounded-lg text-[#7b7e81] p-4 mt-4 mb-4"
                            >
                                <div className="grid grid-cols-3 items-center w-full mb-6">
                                    <h1 className="text-2xl font-bold text-[#2C3E50] text-left">
                                        Race ID: {raceId}
                                    </h1>
                                    <h1 className="text-2xl font-bold text-[#2C3E50] text-center">
                                        Total Score: {'100'}
                                    </h1>
                                </div>
                                <EChartsReact
                                    option={option}
                                    style={{ height: '550px', width: '100%' }}
                                    className="mx-auto"
                                />
                                <div className="flex flex-wrap items-start text-[#2C3E50] gap-4">
                                    <TextBox
                                        title="Race Type"
                                        text={'N/A'}
                                        gap="gap-2"
                                        fontSize=""
                                    />
                                    <TextBox
                                        title="Average Efficiency"
                                        text={String(getAverageEfficiency(raceData) * 100) + '%'}
                                        gap="gap-2"
                                        fontSize=""
                                    />
                                    <TextBox
                                        title="Complete Time"
                                        text={String(getRaceTime(raceData)) + 's'}
                                        gap="gap-2"
                                        fontSize=""
                                    />
                                    <TextBox
                                        title="Total Power Consumption"
                                        text={calculateTotalWork(raceData) + 'J'}
                                        gap="gap-2"
                                        fontSize=""
                                    />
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
    );
};

export default TeamRaces;
