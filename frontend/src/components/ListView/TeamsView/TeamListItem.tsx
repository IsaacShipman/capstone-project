import {
    Avatar,
    Button,
    ListItemAvatar,
    ListItemButton,
    ListItemText,
    useTheme,
} from '@mui/material';
import { useParams } from 'react-router-dom';

interface TeamListItemProps {
    team: any;
    showButtons?: boolean;
    onLinkDevice?: (teamId: string) => void;
    onUnlinkDevice?: (teamId: string) => void;
}

export default function TeamListItem({
    team,
    showButtons = false,
    onLinkDevice,
    onUnlinkDevice,
}: TeamListItemProps) {
    const { eventId } = useParams<{ eventId: string }>();
    const theme = useTheme();

    if (!team) {
        return null;
    }

    const handleClick = (e: React.MouseEvent) => {
        if (showButtons) {
            e.preventDefault(); // Prevent navigation if `showButtons` is true this means the user is viewing from the device manager popup
        }
    };

    return (
        <ListItemButton
            component="a"
            href={showButtons ? undefined : `/events/${eventId}/teams/${team.id}`} // Disable href if `showButtons` is true, reason is above ^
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
            onClick={handleClick}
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
                    T
                </Avatar>
            </ListItemAvatar>

            <ListItemText
                primary={team.name}
                secondary={team.vehicle_class + ' | ' + team.vehicle_type}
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

            {showButtons && (
                <div style={{ display: 'flex', gap: '8px' }}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={(e) => {
                            e.stopPropagation();
                            onLinkDevice?.(team.id);
                        }}
                    >
                        Link
                    </Button>
                </div>
            )}
        </ListItemButton>
    );
}
