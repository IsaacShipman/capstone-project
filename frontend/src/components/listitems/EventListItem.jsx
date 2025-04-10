import { Avatar, Button, createTheme, ListItemAvatar, ListItemButton, ListItemText, ThemeProvider } from '@mui/material';
import ListItem from '@mui/material/ListItem';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2',
        },
        red: {
            main: '#ff0000',
        },
        green: {
            main: '#00ff00',
        },
    },
})


export default function EventListItem({event}) {
    if (!event) {
        return null; // Handle the case where team is undefined
    }

    return (
        <ThemeProvider theme={theme}>
            <ListItem key={event.id} disablePadding
                secondaryAction={
                    <>
                        <ListItemButton style={{ gap: '10px' }}>
                            <Button variant="contained" color="green" >
                                Start
                            </Button> {/* This makes the button stick to the right, according to the MUI settings */}

                            <Button variant="contained" color="primary" >
                                Details
                            </Button> {/* This makes the button stick to the right, according to the MUI settings */}
                        </ListItemButton>
                    </>
                }
                style={{border: '1px solid #eee', margin: '9px', borderRadius: '5px'}}
            >
                <ListItemButton>
                
                    <ListItemAvatar>
                        <Avatar>
                        </Avatar>
                    </ListItemAvatar>
                    
                    <ListItemText primary={event.name} secondary={event.time +" | " + (event.teams).length + " Teams | " + event.length} />
                </ListItemButton>
                
            </ListItem>
        </ThemeProvider>
    )
}