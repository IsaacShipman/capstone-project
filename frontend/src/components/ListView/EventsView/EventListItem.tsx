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
            <ListItem
                key={event.id}
                disablePadding
                style={{
                    border: '1px solid #eee',
                    margin: '9px',
                    borderRadius: '5px',
                    display: 'flex',
                    flexDirection: 'row',
                    padding: '10px',
                    backgroundColor: '#fff',
                    width: '100%',
                    justifyContent: 'space-between',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'left' }}>
                    <ListItemButton href={`/events/${event.id}`}>
                        <ListItemAvatar>
                            <Avatar></Avatar>
                        </ListItemAvatar>

                        <ListItemText
                            primary={event.name}
                            secondary={
                                'Event date: ' +
                                formatDate(event.date) +
                                ' | Event Location: ' +
                                event.location
                            }
                        />
                    </ListItemButton>
                </div>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'right',
                        gap: '3px',
                        paddingRight: '10px',
                    }}
                >
                    <Button variant="contained" color="secondary">
                        Start
                    </Button>

                    <Button href={`/events/${event.id}`} variant="contained" color="primary">
                        Details
                    </Button>
                </div>
            </ListItem>
        </ThemeProvider>
    );
}
