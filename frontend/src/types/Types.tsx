export interface Team {
    id: number;
    name: string;
    vehicle_type: string;
    vehicle_class: string;
    event_id: number;
    created_at: string;
    position?: number;
    lap_time?: number;
    driver1_name?: string;
    driver2_name?: string;
    contact_email?: string;
    contact_phone?: string;
    kart_type?: string;
    team_manager?: string;
    country?: string;
    team_logo?: string;
    team_description?: string;
    sponsor_info?: string;
    technical_specs?: string;
    updated_at?: string;
    race_status?: string;
}

export type TeamDraft = Omit<Team, 'id' | 'created_at'>;

export interface Race {
    id: number;
    name: string;
    event_id: number;
    race_type: string;
}

export interface Race {
    id: number;
    name: string;
    event_id: number;
    race_type: string;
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

export type EventDraft = Omit<Event, 'id' | 'created_at' | 'updated_at'>;

export interface EventWithTeamsRaces extends Event {
    teams: Team[];
    races: Race[];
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
    start_time: string;
    end_time: string;
    created_at: string;
    updated_at: string;
}

export type RaceDraft = Omit<Race, 'id' | 'created_at' | 'updated_at' | 'end_time'>;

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

export interface NavItem {
    title: string;
    destination?: string;
    icon?: React.ReactNode;
    children?: NavItem[];
}

export interface TeamRaceData {
    time: string;
    voltage: number;
    current: number;
    power: number;
    energy: number;
}

export interface Score {
    team_id: number;
    race_id: number;
    max_energy_consumption: number;
    total_time: number;
    max_power: number;
    score?: number;
}

export interface ScoreSummary {
    team_id: number;
    min_energy_consumption: number;
    min_time: number;
    score: number;
}

export interface SearchOption {
    label: string;
    type: 'team' | 'event' | 'race';
    id: number;
    eventId?: number;
}

export interface PowerViolation {
    time_sec: number;
    power: number;
    position_percent: number;
}
