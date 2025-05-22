import React, { useEffect, useState } from 'react';
import NavButton from './NavButton';
import { EventWithTeams, Team, Event, NavItem } from '../../types/Types';
import { fetchEvents } from '../../handlers/EventHandlers';
import { fetchTeams } from '../../handlers/TeamHandlers';
import { useLocation } from 'react-router-dom';
import generateNavItems from './util/NavItemCreator';

// Removed duplicate import of DeviceManagerPopup
import { Button } from '@mui/material';

// Type definition for navigation items to ensure type safety
type NavNode = {
    title: string;
    route?: string;
    children?: NavNode[];
};

// Hardcoded navigation structure
// Actual structure will be gathered from backend
const navStructure: NavNode[] = [
    { title: 'Dashboard', route: '/dashboard', children: [] },
    {
        title: 'Events',
        route: '/events',
        children: [
            {
                title: 'Event 1',
                route: '/events/1',
                children: [
                    {
                        title: 'Teams',
                        route: '/events/1/teams',
                        children: [
                            { title: 'Team 1', route: '/events/1/teams/1' },
                            { title: 'Team 2', route: '/events/1/teams/2' },
                        ],
                    },
                    { title: 'Races', route: '/events/1/races' },
                    { title: 'Results', route: '/events/1/results' },
                ],
            },
            {
                title: 'Event 2',
                route: '/events/2',
                children: [
                    {
                        title: 'Teams',
                        route: '/events/2/teams',
                        children: [
                            { title: 'Team 1', route: '/events/2/teams/1' },
                            { title: 'Team 2', route: '/events/2/teams/2' },
                        ],
                    },
                    { title: 'Races', route: '/events/2/races' },
                    { title: 'Results', route: '/events/2/results' },
                ],
            },
        ],
    },
    {
        title: 'Energy Monitor',
        route: '/monitor',
    },
];

const Navigation: React.FC = () => {
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const [navItems, setNavItems] = useState<NavItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const currentPath = useLocation().pathname;

    const togglePopup = () => {
        setIsPopupVisible((prev) => !prev);
    };

    // Fetch events and teams data to generate nav on mount
    useEffect(() => {
        const loadEvents = async () => {
            setIsLoading(true);
            try {
                const fetchedEvents: Event[] = await fetchEvents();

                const eventsWithTeams: EventWithTeams[] = await Promise.all(
                    fetchedEvents.map(async (event) => {
                        const teamsForEvent: Team[] = await fetchTeams(event.id);
                        return {
                            ...event,
                            teams: teamsForEvent,
                        };
                    })
                );

                setNavItems(generateNavItems(eventsWithTeams));
                setIsLoading(false);
            } catch (error) {
                console.error('Failed to fetch events or teams:', error);
            }
        };

        loadEvents();
    }, []);

    return (
        <nav className="p-4 flex flex-col space-y-2 bg-[#125ea9] dark:bg-[#3f51a5] rounded-lg h-[82%] w-full overflow-y-auto scroll-container">
            {isLoading ? (
                <h1 className="text-md text-center mt-5 font-medium text-white">Loading...</h1>
            ) : (
                navItems.map((item, index) => (
                    <NavButton key={index} item={item} currentPath={currentPath} />
                ))
            )}
        </nav>
    );
};

export default Navigation;
