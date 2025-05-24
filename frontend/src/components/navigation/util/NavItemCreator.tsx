import EventNoteIcon from '@mui/icons-material/EventNote';
import EventIcon from '@mui/icons-material/Event';
import GroupIcon from '@mui/icons-material/Group';
import GroupsIcon from '@mui/icons-material/Groups';
import CalendarViewMonthIcon from '@mui/icons-material/CalendarViewMonth';
import FlagIcon from '@mui/icons-material/Flag';
import FeedIcon from '@mui/icons-material/Feed';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import SpeedIcon from '@mui/icons-material/Speed';
import BoltIcon from '@mui/icons-material/Bolt';
import GestureIcon from '@mui/icons-material/Gesture';
import { EventWithTeamsRaces, NavItem } from '../../../types/Types';

const ICON_COLOR = '#f8f8f8';
const MAX_EVENTS = 4;
const MAX_TEAMS = 3;
const MAX_RACES = 3;

function generateNavItems(events: EventWithTeamsRaces[]): NavItem[] {
    const eventNavItem: NavItem = {
        title: 'Events',
        icon: <EmojiEventsIcon sx={{ color: ICON_COLOR }} />,
        children: [
            ...events.slice(0, MAX_EVENTS).map((event) => ({
                title: event.name,
                icon: <EventIcon sx={{ color: ICON_COLOR }} />,
                children: [
                    {
                        title: `Event ${event.id} Details`,
                        destination: `/events/${event.id}`,
                        icon: <EventNoteIcon sx={{ color: ICON_COLOR }} />,
                    },
                    {
                        title: `Event ${event.id} Teams`,
                        icon: <GroupsIcon sx={{ color: ICON_COLOR }} />,
                        children: [
                            ...event.teams.slice(0, MAX_TEAMS).map((team) => ({
                                title: `Team ${team.name}`,
                                destination: `/events/${event.id}/teams/${team.id}`,
                                icon: <GroupIcon sx={{ color: ICON_COLOR }} />,
                            })),
                            {
                                title: `All Teams`,
                                destination: `/events/${event.id}/teams`,
                                icon: <GroupsIcon sx={{ color: ICON_COLOR }} />,
                            },
                        ],
                    },
                    {
                        title: `Event ${event.id} Races`,
                        icon: <FlagIcon sx={{ color: ICON_COLOR }} />,
                        children: [
                            ...event.races.slice(0, MAX_RACES).map((race) => ({
                                title: `Race ${race.id}`,
                                destination: `/events/${event.id}/races/${race.id}`,
                                icon: race.race_type === 'endurance' ? (
                                    <BoltIcon sx={{ color: ICON_COLOR }} />
                                ) : race.race_type === 'drag' ? (
                                    <SpeedIcon sx={{ color: ICON_COLOR }} />
                                ) : (
                                    <GestureIcon sx={{ color: ICON_COLOR }} />
                                ),
                            })),
                            {
                                title: `All Races`,
                                destination: `/events/${event.id}/races`,
                                icon: <FeedIcon sx={{ color: ICON_COLOR }} />,
                            },
                        ],
                    },
                    {
                        title: `Event ${event.id} Leaderboard`,
                        destination: `/events/${event.id}/leaderboard`,
                        icon: <EmojiEventsIcon sx={{ color: ICON_COLOR }} />,
                    },
                ],
            })),
            {
                title: 'All Events',
                destination: '/events',
                icon: <CalendarViewMonthIcon sx={{ color: ICON_COLOR }} />,
            },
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

export default generateNavItems;
