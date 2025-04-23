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
        <ListItemButton href={`/events/${eventId}/teams/${team.id}`} className={`shadow-md`} sx={{ borderLeft: "6px solid #39a6f2", p: 2, mb: 2, borderRadius: 2, backgroundColor: '#ffffff', '&:hover': { backgroundColor: '#f8f8f8' } }}>
            <ListItemAvatar>
                <Avatar>T</Avatar>
            </ListItemAvatar>

            <ListItemText
                primary={team.name}
                secondary={team.vehicle_class + ' | ' + team.vehicle_type}
            />
        </ListItemButton>
    );
}
