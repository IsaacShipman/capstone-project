import { Team } from '../../types/Types';
import EChartsReact from 'echarts-for-react';
import { Race, TeamRaceData } from '../../types/Types';
import TextBox from './TextBox';
import { useTheme } from '@mui/material';
import { useState, useEffect } from 'react';
import { fetchMaxEnergyUsage } from '../../handlers/TeamRaceDataHandlers';
import { useFetch } from '../../hooks/useFetch';
import Loading from '../Responses/Loading';

interface TeamRaceChartProps {
    race: Race;
    teamRaceData: TeamRaceData[] | null;
    teamId: number;
}

const TeamRaceChart: React.FC<TeamRaceChartProps> = ({ race, teamRaceData, teamId }) => {
    const theme = useTheme();

    // const [totalEnergy, setTotalEnergy] = useState<string>('0');

    // useEffect(() => {
    //     const fetchEnergy = async () => {
    //         if (!teamId || !race.id) return;

    //         try {
    //             const data = await fetchMaxEnergyUsage(race.id, teamId);
    //             setTotalEnergy(String(data.max_energy_consumption));
    //         } catch (error) {
    //             console.error('Error fetching energy data:', error);
    //         }
    //     };

    //     fetchEnergy();
    // }, [race.id, teamId]);

    const {
        data: totalEnergy,
        loading: totalEnergyLoading,
        isNotFound: isTotalEnergyNotFound,
        refetch: refetchTotalEnergy,
    } = useFetch(() => fetchMaxEnergyUsage(race.id, teamId), []);

    function getAverageEfficiency(race: TeamRaceData[] | null): number {
        return 1;
    }

    function getRaceTime(raceData: TeamRaceData[] | null): number {
        if (!raceData || raceData.length === 0) return 0;
        const times = raceData.map((d) => new Date(d.time).getTime() / 1000);
        return times[times.length - 1] - times[0];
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
                <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">Loading...</h1>
            </div>
        );
    }

    if (isTotalEnergyNotFound || !totalEnergy) {
        return (
            <div className="flex flex-col gap-2 text-[#7b7e81]">
                <h1 className="text-2xl font-bold text-[#2C3E50] dark:text-white">
                    Data not found
                </h1>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2 text-[#7b7e81] dark:text-white w-full">
            <div className="grid grid-cols-3 items-center w-full mb-6">
                <h1 className="text-lg font-bold text-[#2C3E50] dark:text-white">
                    Accumulated Score: {'100'}
                </h1>
            </div>
            <div className="flex flex-row gap-2 justify-between items-start w-full">
                <EChartsReact
                    option={option}
                    style={{ height: '280px', width: '50%' }}
                    className="mx-auto"
                />
                <div className="flex flex-1 flex-col items-start text-[#2C3E50] dark:text-white gap-1">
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
                        title="Total Energy Consumption"
                        text={totalEnergy.max_energy_consumption + 'J'}
                        gap="gap-2"
                        fontSize=""
                    />
                </div>
            </div>
        </div>
    );
};

export default TeamRaceChart;
