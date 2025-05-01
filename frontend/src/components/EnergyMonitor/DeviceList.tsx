// DeviceList.tsx
import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@mui/material";

type Device = {
  id: number;
  ip: string;
  last_seen: number;
};

interface DeviceListProps {
  onDeviceSelect: (deviceId: number) => void; // Callback for selecting a device
}

export function DeviceList({ onDeviceSelect }: DeviceListProps) {
  const [devices, setDevices] = useState<Device[]>([]);

  const [devicesFake] = useState<Device[]>([
    { id: 1, ip: "192.168.1.101", last_seen: 1698765600 },
    { id: 2, ip: "192.168.1.102", last_seen: 1698769200 },
    { id: 3, ip: "192.168.1.103", last_seen: 1698772800 },
      // axios.get<Device[]>("http://localhost:8000/devices")
  ]);



  return (
    <div>
      <ul>
        {devicesFake.map((device) => (
          <li key={device.id}>
            {device.ip} (Last seen: {new Date(device.last_seen * 1000).toLocaleTimeString()})
            <Button
              variant="contained"
              color="primary"
              onClick={() => onDeviceSelect(device.id)} // Trigger the callback with the selected device ID
              style={{ marginLeft: '10px' }}
            >
              Link
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@mui/material';

type Device = {
    id: number;
    ip: string;
    last_seen: number;
};

interface DeviceListProps {
    onDeviceSelect: (deviceId: number) => void; // Callback for selecting a device
}

export function DeviceList({ onDeviceSelect }: DeviceListProps) {
    const [devices, setDevices] = useState<Device[]>([]);

    const [devicesFake] = useState<Device[]>([
        { id: 1, ip: '192.168.1.101', last_seen: 1698765600 },
        { id: 2, ip: '192.168.1.102', last_seen: 1698769200 },
        { id: 3, ip: '192.168.1.103', last_seen: 1698772800 },
        // axios.get<Device[]>("http://localhost:8000/devices")
    ]);

    return (
        <div>
            <ul>
                {devicesFake.map((device) => (
                    <li key={device.id}>
                        {device.ip} (Last seen:{' '}
                        {new Date(device.last_seen * 1000).toLocaleTimeString()})
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => onDeviceSelect(device.id)} // Trigger the callback with the selected device ID
                            style={{ marginLeft: '10px' }}
                        >
                            Link
                        </Button>
                    </li>
                ))}
            </ul>
        </div>
    );
}}
