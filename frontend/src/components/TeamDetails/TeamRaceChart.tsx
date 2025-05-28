import EChartsReact from 'echarts-for-react';
import { Race, TeamRaceData } from '../../types/Types';
import TextBox from './TextBox';
import { useTheme } from '@mui/material';
import { fetchMaxEnergyUsage } from '../../handlers/TeamRaceDataHandlers';
import { useFetch } from '../../hooks/useFetch';

interface TeamRaceChartProps {
    race: Race;
    teamRaceData: TeamRaceData[] | null;
    teamId: number;
    score?: number;
    dqStates: Record<number, boolean>;
    dnfStates: Record<number, boolean>;
}

const TeamRaceChart: React.FC<TeamRaceChartProps> = ({
    race,
    teamRaceData,
    teamId,
    score,
    dqStates,
    dnfStates,
}) => {
    const theme = useTheme();

    const {
        data: totalEnergy,
        loading: totalEnergyLoading,
        isNotFound: isTotalEnergyNotFound,
    } = useFetch(() => fetchMaxEnergyUsage(race.id, teamId), []);

    function getAverageEfficiency(race: TeamRaceData[] | null): number {
        if (!race || race.length === 0) return 0;

        const totalPower = race.reduce((sum, data) => sum + (data.power || 0), 0);

        return Number((totalPower / race.length).toFixed(2));
    }

    function getRaceTime(raceData: TeamRaceData[] | null): number {
        if (!raceData || raceData.length === 0) return 0;
        const times = raceData.map((d) => new Date(d.time).getTime());
        return times[times.length - 1] - times[0];
    }

    function calculateTotalWork(): number {
        return Number(Number(totalEnergy?.max_energy_consumption).toFixed(2));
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
            data: ['Voltage (V)', 'Current (A)', 'Power (W)', 'Energy (J)'],
            selected: {
                'Voltage (V)': false,
                'Current (A)': false,
                'Power (W)': false,
                'Energy (J)': true,
            },
            textStyle: {
                color: theme.palette.mode === 'dark' ? '#fff' : '#222',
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
            {
                name: 'Energy (J)',
                type: 'line',
                data: teamRaceData.map((d) => d.energy) || [],
                sampling: 'average',
            },
        ],
        dataZoom: [{ type: 'inside' }, { type: 'slider', show: true, xAxisIndex: [0] }],
    };

    if (totalEnergyLoading) {
        return (
            <div className="flex flex-col gap-2">
                <h1 className="text-lg font-semibold text-[#2C3E50] dark:text-white">Loading...</h1>
            </div>
        );
    }

    if (isTotalEnergyNotFound || !totalEnergy) {
        return (
            <div className="flex flex-col gap-2 text-[#7b7e81]">
                <h1 className="text-2xl font-semibold text-[#2C3E50] dark:text-white">
                    Data not found
                </h1>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2 text-[#7b7e81] dark:text-white w-full">
            <div className="flex flex-row gap-x-2 w-full mb-3">
                <h1 className="text-lg font-medium text-[#2C3E50] dark:text-white">
                    Accumulated Score:
                </h1>
                <h1 className="text-lg font-bold text-[#2C3E50] dark:text-white">
                    {String(score)}
                </h1>
            </div>
            <div className="flex flex-row gap-2 justify-between items-start w-full">
                <div className="relative w-[50%] h-[280px] mx-auto">
                    <EChartsReact option={option} style={{ height: '100%', width: '100%' }} />
                    {(dqStates[race.id] || dnfStates[race.id]) && (
                        <div className="absolute top-0 left-0 w-full h-full bg-red-500 bg-opacity-30 z-10 flex items-center justify-center rounded">
                            <h1 className="text-neutral-100 dark:text-white font-bold text-xl text-center z-20">
                                Score Invalidated
                            </h1>
                        </div>
                    )}
                </div>
                <div className="flex flex-1 flex-col items-start text-[#2C3E50] dark:text-white gap-1">
                    <TextBox
                        title="Average Power"
                        text={String(getAverageEfficiency(teamRaceData)) + 'W'}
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
                        title="Total Energy Consumption"
                        text={calculateTotalWork() + 'J'}
                        gap="gap-2"
                        fontSize=""
                    />
                </div>
            </div>
        </div>
    );
};

export default TeamRaceChart;
