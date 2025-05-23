import React, { useEffect, useState } from 'react';
import NavButton from './NavButton';
import { EventWithTeamsRaces, Team, Event, NavItem, Race, SearchOption } from '../../types/Types';
import { fetchEvents } from '../../handlers/EventHandlers';
import { fetchTeams } from '../../handlers/TeamHandlers';
import { useLocation } from 'react-router-dom';
import generateNavItems from './util/NavItemCreator';
import { fetchRacesByEventId } from '../../handlers/RaceHandlers';
import SearchBar from './SearchBar';

const Navigation: React.FC = () => {
    const [navItems, setNavItems] = useState<NavItem[]>([]);
    const [searchOptions, setSearchOptions] = useState<SearchOption[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const currentPath = useLocation().pathname;

    // Fetch events and teams data to generate nav on mount
    useEffect(() => {
        const loadEvents = async () => {
            setIsLoading(true);
            try {
                const fetchedEvents: Event[] = await fetchEvents();

                const eventsWithTeams: EventWithTeamsRaces[] = await Promise.all(
                    fetchedEvents.map(async (event) => {
                        const teamsForEvent: Team[] = await fetchTeams(event.id);
                        const racesForEvent: Race[] = await fetchRacesByEventId(event.id);
                        return {
                            ...event,
                            teams: teamsForEvent,
                            races: racesForEvent,
                        };
                    })
                );

                setNavItems(generateNavItems(eventsWithTeams));
                const options: SearchOption[] = eventsWithTeams.flatMap(event => [
                    { label: event.name, type: 'event', id: event.id, eventId: event.id },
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
