import { Avatar, Button, createTheme, ListItemAvatar, ListItemButton, ListItemText, ThemeProvider } from '@mui/material';
import ListItem from '@mui/material/ListItem';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2',
        },
        secondary: {
            main: '#57c441',
        }
    },

})

interface EventListItemProps {
    event: any;
}


export default function EventListItem({ event }: EventListItemProps) {
    if (!event) {
        return null; // Handle the case where team is undefined
    }

    return (
        <ThemeProvider theme={theme}>
            <ListItem key={event.id} disablePadding
                secondaryAction={
                    <>
                        <ListItemButton style={{ gap: '10px' }}>
                            <Button variant="contained" color="secondary" >
                                Start
                            </Button> {/* This makes the button stick to the right, according to the MUI settings */}

                            <Button variant="contained" color="primary" >
                                Details
                            </Button> {/* This makes the button stick to the right, according to the MUI settings */}
                        </ListItemButton>
                    </>
                }
                style={{ border: '1px solid #eee', margin: '9px', borderRadius: '5px' }}
            >
                <ListItemButton>

                    <ListItemAvatar>
                        <Avatar>
                        </Avatar>
                    </ListItemAvatar>

                    <ListItemText primary={event.name} secondary={event.time + " | " + (event.teams).length + " Teams | " + event.length} />
                </ListItemButton>

            </ListItem>
        </ThemeProvider>
    )
}