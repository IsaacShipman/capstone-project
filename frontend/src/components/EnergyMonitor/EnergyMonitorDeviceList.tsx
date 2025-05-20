import { useEffect, useState } from 'react';
import MonitorListItem from '../ListView/MonitorsView/MonitorListItem';
import { fetchRegisteredDevices } from '../../handlers/DeviceHandlers';

interface EnergyMonitorDeviceListProps {
    eventId: number;
}

export default function EnergyMonitorDeviceList({ eventId }: EnergyMonitorDeviceListProps) {
    const [devices, setDevices] = useState<{ id: number; team_assigned: any; last_seen: number;[key: string]: any }[]>([]);
    const [recentlyUnlinked, setRecentlyUnlinked] = useState<Set<number>>(new Set()); // Track recently unlinked devices

    useEffect(() => {
        const loadDevices = async () => {
            try {
                const fetchedDevices = await fetchRegisteredDevices();
                console.log('Fetched devices:', fetchedDevices);
                setDevices(fetchedDevices);
            } catch (error) {
                console.error('Failed to fetch active devices:', error);
            }
        };

        // Initial fetch
        loadDevices();

        // Set up interval to fetch devices every 20 seconds
        const intervalId = setInterval(loadDevices, 60000);

        // Cleanup interval on component unmount
        return () => clearInterval(intervalId);
    }, []);

    const handleDeviceUnlink = (deviceId: number) => {
        setDevices((prevDevices) =>
            prevDevices.map((device) =>
                device.id === deviceId ? { ...device, team_assigned: null } : device
            )
        );

    };

    const handleTeamAssign = (deviceId: number, teamId: string) => {
        setDevices((prevDevices) =>
            prevDevices.map((device) =>
                device.id === deviceId ? { ...device, team_assigned: teamId } : device
            )
        );


    };

    // Get the current time in seconds
    const currentTime = Math.floor(Date.now() / 1000);

    // Separate devices into active and disconnected
    const activeDevices = devices.filter(
        (device) => currentTime - device.last_seen <= 120 // Check if last_seen is within 120 seconds
    );
    const disconnectedDevices = devices.filter(
        (device) => currentTime - device.last_seen > 120 // Check if last_seen is more than 120 seconds ago
    );

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4 select-none h-full">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50]">Energy Monitors</h1>
            </header>

            <div className="overflow-y-auto h-[85vh] grid grid-cols-2 gap-4">
                {/* Active Devices Column */}
                <div>
                    <h2 className="font-bold text-lg ml-2 mt-2">Active Devices</h2>
                    <div className="overflow-auto rounded-lg">
                        {activeDevices.map((device) => (
                            <MonitorListItem
                                key={device.id}
                                eventId={eventId}
                                device={device}
                                onDeviceUnlink={handleDeviceUnlink}
                                onTeamAssign={handleTeamAssign} // Pass the callback
                            />
                        ))}
                    </div>
                </div>

                {/* Disconnected Devices Column */}
                <div>
                    <h2 className="font-bold text-lg ml-2 mt-2">Disconnected Devices</h2>
                    <div className="overflow-auto rounded-lg">
                        {disconnectedDevices.map((device) => (
                            <MonitorListItem
                                key={device.id}
                                eventId={eventId}
                                device={device}
                                onDeviceUnlink={handleDeviceUnlink}
                                onTeamAssign={handleTeamAssign} // Pass the callback
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}