import React, { useEffect, useState } from 'react';
import DeviceManagerPopup from '../EnergyMonitor/DeviceManagerPopup';
import NavButton from './NavButton';
import { EventWithTeams, Team, Event, NavItem } from '../../types/Types';
import { fetchEvents } from '../../handlers/EventHandlers';
import { fetchTeams } from '../../handlers/TeamHandlers';
import { useLocation } from 'react-router-dom';
import generateNavItems from './util/NavItemCreator';


const Navigation: React.FC = () => {
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const [navItems, setNavItems] = useState<NavItem[]>([])
    const currentPath = useLocation().pathname;

    const togglePopup = () => {
        setIsPopupVisible((prev) => !prev);
    };

    // Fetch events and teams data to generate nav on mount
    useEffect(() => {
        const loadEvents = async () => {
            try {
                const fetchedEvents: Event[] = await fetchEvents();
                console.log('Fetched events:', fetchedEvents);

                const fetchedTeams: Team[] = await fetchTeams();
                console.log('Fetched teams:', fetchedTeams);

                const eventsWithTeams: EventWithTeams[] = fetchedEvents.map(event => ({
                    ...event,
                    teams: fetchedTeams // TODO: NEED TO FILTER TEAMS BASED ON EVENT ID OR SOMEWAY
                }));

                setNavItems(generateNavItems(eventsWithTeams));
            } catch (error) {
                console.error('Failed to fetch events:', error);
            }
        };

        loadEvents();
    }, []);

    return (
        <nav className="p-4 flex flex-col space-y-2 bg-[#24394E] rounded-lg h-[90vh] w-full overflow-y-auto scroll-container">
            {navItems.map((item, index) => (
                <NavButton key={index} item={item} currentPath={currentPath} />
            ))}

            <div className="flex-grow flex items-end select-none">
                <button
                    onClick={togglePopup}
                    className="bg-[#3C5E70] text-white px-4 py-3 rounded-lg w-full"
                >
                    Manage Devices
                </button>
            </div>
            {isPopupVisible && <DeviceManagerPopup onClose={togglePopup} />}
        </nav>
    );
};

export default Navigation;
