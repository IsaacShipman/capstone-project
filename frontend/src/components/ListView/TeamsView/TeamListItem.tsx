import { Avatar, Button, ListItemAvatar, ListItemButton, ListItemText } from '@mui/material';
import { useParams } from 'react-router-dom';
import ListItem from '@mui/material/ListItem';

interface TeamListItemProps {
    team: any;
}
export default function TeamListItem({ team }: TeamListItemProps) {
    const { eventId } = useParams<{ eventId: string }>();

    if (!team) {
        return null; // Handle the case where team is undefined
    }

    return (
        <ListItem
            key={team.id}
            disablePadding
            secondaryAction={
                <ListItemButton>
                    <Button href={`/events/${eventId}/teams/${team.id}`} variant="contained" color="primary">
                        Details
                    </Button>{' '}
                    {/* This makes the button stick to the right, according to the MUI settings */}
                </ListItemButton>
            }
            style={{ border: '1px solid #eee', margin: '9px', borderRadius: '5px' }}
        >
            <ListItemButton href={`/teams/${team.id}`}>
                <ListItemAvatar>
                    <Avatar></Avatar>
                </ListItemAvatar>

                <ListItemText
                    primary={team.name}
                    secondary={team.vehicle_class + ' | ' + team.vehicle_type}
                />
            </ListItemButton>
        </ListItem>
    );
}
