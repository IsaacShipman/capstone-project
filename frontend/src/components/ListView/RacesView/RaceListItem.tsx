import { Avatar, Button, ListItemAvatar, ListItemButton, ListItemText } from '@mui/material';
import { useParams } from 'react-router-dom';
import ListItem from '@mui/material/ListItem';

interface RaceListItemProps {
    race: any;
}
export default function RaceListItem({ race }: RaceListItemProps) {
    const { eventId } = useParams<{ eventId: string }>();

    if (!race) {
        return null;
    }

    return (
        <ListItemButton href={`/events/${eventId}/races/${race.id}`} className={`shadow-md`} sx={{ borderLeft: "6px solid #39a6f2", p: 2, mb: 2, borderRadius: 2, backgroundColor: '#ffffff', '&:hover': { backgroundColor: '#f8f8f8' } }}>
            <ListItemAvatar>
                <Avatar>R</Avatar>
            </ListItemAvatar>

            <ListItemText
                primary={race.name}
                secondary={"Race ID: " + race.id}
            />
        </ListItemButton>
    );
}
