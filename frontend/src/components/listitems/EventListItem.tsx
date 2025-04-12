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
                            <Button variant="contained" color="primary" >
                                Start
                            </Button> {/* This makes the button stick to the right, according to the MUI settings */}

                            <Button variant="outlined" color="primary">
                                Details
                            </Button> {/* This makes the button stick to the right, according to the MUI settings */}
                        </ListItemButton>
                    </>
                }   
                style={{ border: '1px solid #eee', margin: '9px', borderRadius: '5px', display: 'flex', flexDirection: 'row', padding: '10px', backgroundColor: '#fff' }}
            >
                <div style={{display: 'flex', alignItems: 'left', width: '70%'}}>
                    <ListItemButton href={`/events/${event.id}`}>

                        <ListItemAvatar>
                            <Avatar>
                            </Avatar>
                        </ListItemAvatar>

                        <ListItemText primary={event.name} secondary={"Time"+ event.time + " | Event date: " + event.date + " | Event Location: " + event.location} />
                    </ListItemButton>
                </div>
                <div style={{ display: 'flex', alignItems: 'right', gap:'3px', width: '25%' }}>
                    
                    <Button variant="contained" color="secondary">
                        Start
                    </Button> 
                
                    <Button href={`/events/${event.id}`} variant="contained" color="primary" >
                        Details
                    </Button> 
                   
                </div>
  

            </ListItem>
        </ThemeProvider>
    )
}