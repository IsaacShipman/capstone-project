import {
    Avatar,
    Button,
    createTheme,
    ListItemAvatar,
    ListItemButton,
    ListItemText,
    ThemeProvider,
} from '@mui/material';
import ListItem from '@mui/material/ListItem';
import { Event } from '../../../types/Types';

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

export default function EventListItem({ event }: { event: Event }) {
    if (!event) {
        return null; // Handle the case where team is undefined
    }

    return (
        <ThemeProvider theme={theme}>
            <ListItemButton href={`/events/${event.id}`} className={`shadow-md`} sx={{ borderLeft: "6px solid #39a6f2", p: 2, mb: 2, borderRadius: 2, backgroundColor: '#ffffff', '&:hover': { backgroundColor: '#f8f8f8' } }}>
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
            </ListItemButton>


        </ThemeProvider>
    );
}
