export interface Event {
    id: number;
    name: string;
    date: string; // Use string because dates are typically serialized as strings in JSON
    location: string;
    description?: string;
    is_ongoing: boolean;
    created_at: string;
    updated_at?: string;
}

export interface NavItem {
    title: string;
    destination: string;
    icon?: React.ReactNode;
    children?: NavItem[];
}
