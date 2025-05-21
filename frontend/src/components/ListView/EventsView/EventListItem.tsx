import {
    Avatar,
    Button,
    createTheme,
    ListItemAvatar,
    ListItemButton,
    ListItemText,
    ThemeProvider,
} from '@mui/material';
import { useState, useEffect } from 'react';
import axios from 'axios';
import ListItem from '@mui/material/ListItem';
import { Event } from '../../../types/Types';
import { useNotification } from '../../../contexts/NotificationContext';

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
}: {
    event: Event;
    ongoingEventId: number | null;
}) {
    const [isOngoing, setIsOngoing] = useState(ongoingEventId === event.id);
    const {addNotification} = useNotification();

    const handleToggleEventStatus = async () => {
        try {
            const newOngoingEventId = isOngoing ? -1 : event.id;
            await axios.post(`/events/setOnGoing/${newOngoingEventId}`);

            // Update the local state to reflect the change
            setIsOngoing(!isOngoing);

            if (isOngoing) {
                addNotification({
                    type: 'info',
                    message: `Event "${event.name}" has been finished`
                });
            } else {
                addNotification({
                    type: 'success',
                    message: `Event "${event.name}" has been started successfully`
                });
            }


        } catch (error) {
            console.error('Failed to update event status:', error);
            addNotification({
                type: 'error',
                message: `Failed to update event status: ${(error as any).message}`
            });
        }
    };

    useEffect(() => {
        setIsOngoing(ongoingEventId === event.id);
    }, [ongoingEventId, event.id]);

    if (!event) {
        return null; // Handle the case where event is undefined
    }

    return (
        <ThemeProvider theme={theme}>
            <ListItemButton
                href={`/events/${event.id}`}
                className={`shadow-md`}
                sx={{
                    borderLeft: "6px solid #39a6f2",
                    p: 2,
                    mb: 2,
                    borderRadius: 2,
                    backgroundColor: '#ffffff',
                    '&:hover': { backgroundColor: '#f8f8f8' },
                }}
            >
                <ListItemAvatar>
                    <Avatar>E</Avatar>
                </ListItemAvatar>

                <ListItemText
                    primary={event.name}
                    secondary={
                        'Event date: ' +
                        formatDate(event.date) +
                        ' | Event Location: ' +
                        event.location
                    }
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

                {/* Add Start/Finish Button */}
                <Button
                    variant="contained"
                    color={isOngoing ? 'secondary' : 'primary'}
                    onClick={handleToggleEventStatus}
                >
                    {isOngoing ? 'Finish' : 'Start'}
                </Button>
            </ListItemButton>
        </ThemeProvider>
    );
}
