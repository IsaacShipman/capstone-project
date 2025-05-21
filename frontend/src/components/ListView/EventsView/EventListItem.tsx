import {
    Avatar,
    Button,
    createTheme,
    IconButton,
    ListItemAvatar,
    ListItemButton,
    ListItemText,
    Menu,
    MenuItem,
    ThemeProvider,
} from '@mui/material';
import { useState, useEffect } from 'react';
import { Event } from '../../../types/Types';
import { useNotification } from '../../../contexts/NotificationContext';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2',
        },
        secondary: {
            main: '#57c441',
        },
    },
});

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export default function EventListItem({
    event,
    ongoingEventId,
    toggleEventStatus,
    deleteEvent,
}: {
    event: Event;
    ongoingEventId: number | null;
    toggleEventStatus: (eventId: number, isOngoing: boolean) => void;
    deleteEvent: (eventId: number) => void;
}) {
    const isOngoing = ongoingEventId === event.id;
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        event.preventDefault();
        setAnchorEl(event.currentTarget);
    };

    const handleClose = (event: React.MouseEvent) => {
        event.stopPropagation();
        setAnchorEl(null);
    };

    const handleToggleStatus = (e: React.MouseEvent) => {
        e.stopPropagation();
        toggleEventStatus(event.id, isOngoing);
        setAnchorEl(null);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        deleteEvent(event.id);
        setAnchorEl(null);
    };

    return (
        <ThemeProvider theme={theme}>
            <ListItemButton
                href={`/events/${event.id}`}
                className={`shadow-md`}
                sx={{
                    borderLeft: isOngoing ? '6px solid #1976d2' : 'none',
                    p: isOngoing ? 3 : 2,
                    mb: 2,
                    borderRadius: 3,
                    backgroundColor: '#ffffff',
                    '&:hover': { backgroundColor: '#f8f8f8' },
                }}
            >
                <ListItemAvatar>
                    <Avatar>E</Avatar>
                </ListItemAvatar>

                <ListItemText
                    primary={event.name}
                    secondary={`Event date: ${formatDate(event.date)} | Event Location: ${event.location}`}
                    slotProps={{
                        primary: {
                            sx: {
                                fontWeight: 'bold',
                                color: '#333',
                            },
                        },
                        secondary: {
                            sx: {
                                color: '#ababab',
                            },
                        },
                    }}
                />

                {/* ... Menu Icon */}
                <IconButton
                    onClick={handleMenuClick}
                    onMouseDown={(e) => e.stopPropagation()} // Prevent ListItemButton click
                >
                    <MoreVertIcon />
                </IconButton>

                <Menu
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleClose}
                    onClick={(e) => e.stopPropagation()}
                >
                    <MenuItem onClick={handleToggleStatus}>
                        {isOngoing ? 'End Event' : 'Start Event'}
                    </MenuItem>
                    <MenuItem onClick={handleDelete} sx={{ color: 'red' }}>
                        Delete Event
                    </MenuItem>
                </Menu>
            </ListItemButton>
        </ThemeProvider>
    );
}
