import React, { useEffect, useState } from 'react';
import NavButton from './NavButton';
import { NavItem, SearchOption } from '../../types/Types';
import { useLocation } from 'react-router-dom';
import generateNavItems from './util/NavItemCreator';
import SearchBar from './SearchBar';
import { useNavigationDetails } from '../../hooks/useNavigationDetail';

const Navigation: React.FC = () => {
    const [navItems, setNavItems] = useState<NavItem[]>([]);
    const [searchOptions, setSearchOptions] = useState<SearchOption[]>([]);
    const currentPath = useLocation().pathname;

    const { events, loading, error } = useNavigationDetails();

    useEffect(() => {
        if (!events) return;

        setNavItems(generateNavItems(events));

        const options: SearchOption[] = events.flatMap(event => [
            { label: event.name, type: "event" as const, id: event.id, eventId: event.id },
            ...event.teams.map(team => ({
                label: team.name,
                type: "team" as const,
                id: team.id,
                eventId: event.id,
            })),
            ...event.races.map(race => ({
                label: race.name,
                type: "race" as const,
                id: race.id,
                eventId: event.id,
            })),
        ]);

        setSearchOptions(options);
    }, [events]);

    return (
        <nav className="p-4 flex flex-col space-y-2 bg-[#125ea9] dark:bg-[#3f51a5] rounded-lg h-[82%] w-full overflow-y-auto scroll-container">
            {loading ? (
                <h1 className="text-md text-center mt-5 font-medium text-white">Loading...</h1>
            ) : (
                <>
                    <SearchBar options={searchOptions} />
                    {navItems.map((item, index) => (
                        <NavButton key={index} item={item} currentPath={currentPath} />
                    ))}
                </>
            )}
        </nav>
    );
};

export default Navigation;
