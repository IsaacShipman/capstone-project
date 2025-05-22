import { Avatar, Button, ListItemAvatar, ListItemButton, ListItemText } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useParams } from 'react-router-dom';
import ListItem from '@mui/material/ListItem';

interface RaceListItemProps {
    race: any;
}
export default function RaceListItem({ race }: RaceListItemProps) {
    const { eventId } = useParams<{ eventId: string }>();
    const theme = useTheme();

    if (!race) {
        return null;
    }

    return (
        <ListItemButton
            href={`/events/${eventId}/races/${race.id}`}
            className={`shadow-md`}
            sx={{
                borderLeft: '4px solid',
                borderLeftColor: theme.palette.primary.main,
                p: { xs: 1.5, sm: 2 },
                ml: { xs: 0, sm: 2 },
                mb: { xs: 1.5, sm: 2 },
                borderRadius: theme.shape.borderRadius,
                backgroundColor: theme.palette.background.paper,
                '&:hover': {
                    backgroundColor: theme.palette.mode === 'dark' ? '#2a2a2a' : '#f4f4f4',
                },
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 0,
            }}
        >
            <ListItemAvatar
                sx={{
                    minWidth: { xs: 40, sm: 56 },
                    mb: { xs: 1, sm: 0 },
                }}
            >
                <Avatar
                    sx={{
                        width: { xs: 32, sm: 40 },
                        height: { xs: 32, sm: 40 },
                        fontSize: { xs: '1.5rem', sm: '1.1rem' },
                        bgcolor: theme.palette.primary.main,
                        color: theme.palette.getContrastText(theme.palette.primary.main),
                    }}
                >
                    R
                </Avatar>
            </ListItemAvatar>

            <ListItemText
                primary={race.name}
                secondary={'Race ID: ' + race.id}
                slotProps={{
                    primary: {
                        sx: {
                            fontWeight: theme.typography.fontWeightBold,
                            color: theme.palette.text.primary,
                            fontSize: { xs: '1rem', sm: '1.1rem' },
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
        </ListItemButton>
    );
}
