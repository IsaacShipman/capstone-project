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
        event.preventDefault();
        setAnchorEl(null);
    };

    const handleToggleStatus = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        toggleEventStatus(event.id, isOngoing);
        setAnchorEl(null);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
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
                    p: { xs: 1.5, sm: isOngoing ? 3 : 2 },
                    ml: { xs: isOngoing ? 3 : 0, sm: isOngoing ? 0 : 2 },
                    mb: { xs: 1.5, sm: 2 },
                    borderRadius: { xs: 2, sm: 3 },
                    backgroundColor: isOngoing ? '#ffffff' : '#fbfbfb',
                    '&:hover': { backgroundColor: isOngoing ? '#f8f8f8' : '#f4f4f4' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    gap: 0,
                }}
            >
                <ListItemAvatar
                    sx={{
                        minWidth: { xs: 40, sm: isOngoing ? 86 : 56 },
                        mb: { xs: 1, sm: 0 },
                    }}
                >
                    <Avatar
                        sx={{
                            width: { xs: 32, sm: isOngoing ? 60 : 40 },
                            height: { xs: 32, sm: isOngoing ? 60 : 40 },
                            fontSize: { xs: '1.5rem', sm: isOngoing ? '1.5rem' : '1.1rem' },
                        }}
                    >
                        E
                    </Avatar>
                </ListItemAvatar>

                <ListItemText
                    primary={event.name}
                    secondary={`Event date: ${formatDate(event.date)} | Event Location: ${event.location}`}
                    slotProps={{
                        primary: {
                            sx: {
                                fontWeight: 'bold',
                                color: '#333',
                                fontSize: { xs: '1rem', sm: isOngoing ? '1.3rem' : '1.1rem' },
                            },
                        },
                        secondary: {
                            sx: {
                                color: '#ababab',
                                fontSize: { xs: '0.85rem', sm: '1rem' },
                            },
                        },
                    }}
                    sx={{
                        mb: { xs: 1, sm: 0 },
                    }}
                />

                <IconButton
                    onClick={handleMenuClick}
                    onMouseDown={(e) => e.stopPropagation()}
                    sx={{
                        ml: { xs: 0, sm: 1 },
                        alignSelf: { xs: 'flex-end', sm: 'center' },
                    }}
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
