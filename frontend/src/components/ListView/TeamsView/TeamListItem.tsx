import { Avatar, Button, ListItemAvatar, ListItemButton, ListItemText } from '@mui/material';
import { useParams } from 'react-router-dom';

interface TeamListItemProps {
    team: any;
    showButtons?: boolean; 
    onLinkDevice?: (teamId: string) => void;
    onUnlinkDevice?: (teamId: string) => void; 
}

export default function TeamListItem({ team, showButtons = false, onLinkDevice, onUnlinkDevice }: TeamListItemProps) {
    const { eventId } = useParams<{ eventId: string }>();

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
                borderLeft: "6px solid #39a6f2",
                p: 2,
                mb: 2,
                borderRadius: 2,
                backgroundColor: '#ffffff',
                '&:hover': { backgroundColor: '#f8f8f8' },
            }}
            onClick={handleClick} 
        >
            <ListItemAvatar>
                <Avatar>T</Avatar>
            </ListItemAvatar>

            <ListItemText
                primary={team.name}
                secondary={team.vehicle_class + ' | ' + team.vehicle_type}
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
