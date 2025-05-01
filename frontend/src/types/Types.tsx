export interface Team {
    id: number;
    name: string;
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
    is_ongoing: boolean;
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
}