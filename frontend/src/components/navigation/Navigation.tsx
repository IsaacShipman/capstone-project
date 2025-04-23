import React, { useEffect, useState } from 'react';
import DeviceManagerPopup from '../EnergyMonitor/DeviceManagerPopup';
import NavButton from './NavButton';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart'; import { EventWithTeams, Team, Event, NavItem } from '../../types/Types';
import EventNoteIcon from '@mui/icons-material/EventNote';
import EventIcon from '@mui/icons-material/Event';
import GroupIcon from '@mui/icons-material/Group';
import { fetchEvents } from '../../handlers/EventHandlers';
import { fetchTeams } from '../../handlers/TeamHandlers';

const ICON_COLOR = "#bfbfbf";

function generateNavItems(events: EventWithTeams[]): NavItem[] {
    const eventNavItem: NavItem = {
        title: 'Events',
        icon: <EmojiEventsIcon sx={{ color: ICON_COLOR }} />,
        children: [
            ...events.slice(0, 4).map(event => ({
                title: event.name,
                destination: `/events/${event.id}`,
                icon: <EventIcon sx={{ color: ICON_COLOR }} />,
                children: event.teams.map(team => ({
                    title: team.name,
                    destination: `/events/${event.id}/teams/${team.id}`,
                    icon: <GroupIcon sx={{ color: ICON_COLOR }} />,
                })),
            })),
            {
                title: 'View All',
                destination: '/events',
                icon: <EventNoteIcon sx={{ color: ICON_COLOR }} />,
            }
        ],
    };

    return [
        {
            title: 'Dashboard',
            destination: '/dashboard',
            icon: <DashboardIcon sx={{ color: ICON_COLOR }} />,
        },

        eventNavItem,

        {
            title: 'Energy Monitors',
            destination: '/monitors',
            icon: <MonitorHeartIcon sx={{ color: ICON_COLOR }} />,
        },
    ];
}

const Navigation: React.FC = () => {
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const [navItems, setNavItems] = useState<NavItem[]>([])

    const togglePopup = () => {
        setIsPopupVisible((prev) => !prev);
    };

    // Fetch events and teams data to generate nav
    useEffect(() => {
        const loadEvents = async () => {
            try {
                const fetchedEvents: Event[] = await fetchEvents();
                console.log('Fetched events:', fetchedEvents);

                const fetchedTeams: Team[] = await fetchTeams();
                console.log('Fetched teams:', fetchedTeams);

                const eventsWithTeams: EventWithTeams[] = fetchedEvents.map(event => ({
                    ...event,
                    teams: fetchedTeams // NEED TO FILTER TEAMS BASED ON EVENT ID OR SOMEWAY
                }));

                setNavItems(generateNavItems(eventsWithTeams));
            } catch (error) {
                console.error('Failed to fetch events:', error);
            }
        };

        loadEvents();
    }, []);

    return (
        <nav className="p-4 flex flex-col space-y-2 bg-[#24394E] rounded-lg h-[90vh] w-full overflow-y-auto">
            {navItems.map((item, index) => (
                <NavButton key={index} item={item} />
            ))}

            <div className="flex-grow flex items-end">
                <button
                    onClick={togglePopup}
                    className="bg-[#3C5E70] text-white px-4 py-2 rounded-lg w-full"
                >
                    Manage Devices
                </button>
            </div>
            {isPopupVisible && <DeviceManagerPopup onClose={togglePopup} />}
        </nav>
    );
};

export default Navigation;
