import { Team } from '../../types/Types';
import EChartsReact from 'echarts-for-react';
import { Race, TeamRaceData } from '../../types/Types';
import TextBox from './TextBox';
import { useTheme } from '@mui/material';

interface TeamRaceChartProps {
    race: Race;
    teamRaceData: TeamRaceData[] | null;
}

const TeamRaceChart: React.FC<TeamRaceChartProps> = ({ race, teamRaceData }) => {
    const theme = useTheme();

    function getAverageEfficiency(race: TeamRaceData[] | null): number {
        return 1;
    }

    function getRaceTime(raceData: TeamRaceData[] | null): number {
        if (!raceData || raceData.length === 0) return 0;
        const times = raceData.map((d) => new Date(d.time).getTime() / 1000);
        return times[times.length - 1] - times[0];
    }

    function calculateTotalWork(raceData: TeamRaceData[] | null): string {
        if (!raceData || raceData.length < 2) return '0.0';
        const time = raceData.map((d) => new Date(d.time).getTime() / 1000);
        const power = raceData.map((d) => Number(d.power));
        let totalWork = 0;

        for (let i = 1; i < time.length; i++) {
            const deltaT = time[i] - time[i - 1];
            const avgPower = (power[i] + power[i - 1]) / 2;
            totalWork += avgPower * deltaT;
        }

        return totalWork.toFixed(1);
    }

    if (!teamRaceData || teamRaceData.length === 0) {
        return (
            <div className="flex flex-col gap-2 text-[#7b7e81]">
                <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">{race.name}</h1>
                <h1 className="text-1.5xl text-[#2C3E50] dark:text-white">
                    No available data for this race
                </h1>
            </div>
        );
    }

    const option = {
        title: {},
        tooltip: {},
        legend: {
            data: ['Voltage (V)', 'Current (A)', 'Power (W)'],
            selected: {
                'Voltage (V)': false,
                'Current (A)': false,
                'Power (W)': true,
            },
            textStyle: {
                color: theme.palette.mode === 'dark' ? '#fff' : '#222', // Dark mode support
            },
        },
        xAxis: {
            data: teamRaceData.map((d) => d.time),
            axisLabel: {
                color: theme.palette.mode === 'dark' ? '#fff' : '#222',
            },
        },
        yAxis: {
            axisLabel: {
                color: theme.palette.mode === 'dark' ? '#fff' : '#222',
            },
        },
        series: [
            {
                name: 'Voltage (V)',
                type: 'line',
                data: teamRaceData.map((d) => d.voltage),
                sampling: 'average',
            },
            {
                name: 'Current (A)',
                type: 'line',
                data: teamRaceData.map((d) => d.current) || [],
                sampling: 'average',
            },
            {
                name: 'Power (W)',
                type: 'line',
                data: teamRaceData.map((d) => d.power) || [],
                sampling: 'average',
            },
        ],
        dataZoom: [{ type: 'inside' }, { type: 'slider', show: true, xAxisIndex: [0] }],
    };

    return (
        <div className="flex flex-col gap-2 text-[#7b7e81] dark:text-white">
            <div className="grid grid-cols-3 items-center w-full mb-6">
                <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-neutral-200 text-left">
                    {race.name}
                </h1>
                <h1 className="text-2xl font-bold text-[#2C3E50] text-center dark:text-white">
                    Total Score: {'100'}
                </h1>
            </div>
            <EChartsReact
                option={option}
                style={{ height: '550px', width: '100%' }}
                className="mx-auto"
            />
            <div className="flex flex-wrap items-start text-[#2C3E50] dark:text-white gap-4">
                <TextBox title="Race Type" text={race.race_type} gap="gap-2" fontSize="" />
                <TextBox
                    title="Average Efficiency"
                    text={String(getAverageEfficiency(teamRaceData) * 100) + '%'}
                    gap="gap-2"
                    fontSize=""
                />
                <TextBox
                    title="Complete Time"
                    text={String(getRaceTime(teamRaceData)) + 's'}
                    gap="gap-2"
                    fontSize=""
                />
                <TextBox
                    title="Total Power Consumption"
                    text={calculateTotalWork(teamRaceData) + 'J'}
                    gap="gap-2"
                    fontSize=""
                />
            </div>
        </div>
    );
};

export default TeamRaceChart;
