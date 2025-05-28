import {
    Avatar,
    IconButton,
    ListItemAvatar,
    ListItemButton,
    ListItemText,
    Menu,
    MenuItem,
} from '@mui/material';
import { useState } from 'react';
import { Event } from '../../../types/Types';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useTheme } from '@mui/material/styles';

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
    const theme = useTheme();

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
        <ListItemButton
            href={`/events/${event.id}`}
            className={`${isOngoing ? 'shadow-lg' : 'shadow-md'}`}
            sx={{
                borderLeft: isOngoing ? '6px solid' : '4px solid',
                borderLeftColor: theme.palette.primary.main,
                p: { xs: 1.5, sm: isOngoing ? 3 : 2 },
                ml: { xs: isOngoing ? 3 : 0, sm: isOngoing ? 0 : 2 },
                mb: { xs: 1.5, sm: 2 },
                borderRadius: theme.shape.borderRadius,
                backgroundColor: isOngoing
                    ? theme.palette.background.default
                    : theme.palette.background.paper,
                '&:hover': {
                    backgroundColor:
                        theme.palette.mode === 'dark'
                            ? '#2a2a2a'
                            : isOngoing
                                ? '#e8e8fc'
                                : '#f4f4f4',
                },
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
                        bgcolor: theme.palette.primary.main,
                        color: theme.palette.getContrastText(theme.palette.primary.main),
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
                            fontWeight: theme.typography.fontWeightBold,
                            color: theme.palette.text.primary,
                            fontSize: { xs: '1rem', sm: isOngoing ? '1.3rem' : '1.1rem' },
                        },
                    },
                    secondary: {
                        sx: {
                            color: theme.palette.text.secondary,
                            fontSize: { xs: '0.85rem', sm: '1rem' },
                        },
                    },
                }}
                sx={{ mb: { xs: 1, sm: 0 } }}
            />

            <IconButton
                onClick={handleMenuClick}
                onMouseDown={(e) => e.stopPropagation()}
                sx={{
                    ml: { xs: 0, sm: 1 },
                    alignSelf: { xs: 'flex-end', sm: 'center' },
                    color: theme.palette.text.primary,
                }}
            >
                <MoreVertIcon />
            </IconButton>

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                onClick={(e) => e.stopPropagation()}
                slotProps={{
                    list: {
                        sx: {
                            bgcolor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                        },
                    },
                }}
            >
                <MenuItem onClick={handleToggleStatus}>
                    {isOngoing ? 'End Event' : 'Start Event'}
                </MenuItem>
                <MenuItem onClick={handleDelete} sx={{ color: theme.palette.error.main }}>
                    Delete Event
                </MenuItem>
            </Menu>
        </ListItemButton >
    );
}
