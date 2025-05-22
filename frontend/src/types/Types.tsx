export interface Team {
    id: number;
    name: string;
    event_id: number;
    vehicle_type: string;
    vehicle_class: string;
    races: Race[];
}

export interface Event {
    id: number;
    name: string;
    date: string;
    location: string;
    description?: string;
    created_at: string;
    updated_at?: string;
}

export interface EventWithTeams extends Event {
    teams: Team[];
}

export interface NavItem {
    title: string;
    destination?: string;
    icon?: React.ReactNode;
    children?: NavItem[];
}

export interface Race {
    id: number;
    name: string;
    event_id: number;
    race_type: string;
}

export interface Device {
    id: number;
    ip: string;
    mac_address: string;
    name: string;
    assigned_team?: number;
    status: string;
    created_at: string;
    updated_at?: string;
}

export interface TeamRaceData {
    time: string;
    voltage: number;
    current: number;
    power: number;
    energy: number;
}
