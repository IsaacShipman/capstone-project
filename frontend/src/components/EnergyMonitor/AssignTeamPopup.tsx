import React, { useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import TeamsView from '../ListView/TeamsView';
import TeamListItem from '../ListView/TeamsView/TeamListItem';
import { assignDeviceToTeam } from '../../handlers/DeviceHandlers'; // Adjust the import path as necessary
import { fetchTeams } from '../../handlers/TeamHandlers'; // Adjust the import path as necessary

interface AssignTeamPopupProps {
    deviceId: number; 
    onClose: () => void;
    onTeamSelect: (teamId: string) => void;
}


export default function AssignTeamPopup({ deviceId, onClose, onTeamSelect }: AssignTeamPopupProps) {
    const [teams, setTeams] = React.useState<any[]>([]); // State to hold teams

    useEffect(() => {
        console.log("Device ID:", deviceId);
        const loadTeams = async () => {
            try {
                const fetchedTeams = await fetchTeams(); 
                console.log('Fetched teams:', fetchedTeams);
                setTeams(fetchedTeams); 
            } catch (error) {
                console.error('Failed to fetch teams:', error);
            }
        };
        loadTeams();

        
        
    }, [deviceId]);



    const handleLinkDevice = (teamId: string) => {
        assignDeviceToTeam(deviceId, teamId.toString()) // Pass deviceId to the API callf
            .then(() => {
                console.log(`Device ${deviceId} assigned to team ${teamId}`);
                onTeamSelect(teamId.toString());
            })
            .catch((error) => {
                console.error('Error assigning device to team:', error);
            });
    };


    return (
        <Dialog
            sx={{
                '& .MuiDialog-paper': {
                    width: '80%',
                    maxHeight: 600,
                },
            }}
            open
            onClose={onClose}
        >
            <DialogTitle>Select a Team</DialogTitle>
            <DialogContent>
                <TeamsView
                    items={teams}
                    renderItem={(team) => (
                        <TeamListItem
                            key={team.id}
                            team={team}
                            showButtons={true}
                            onLinkDevice={handleLinkDevice} // Pass the handler
                        />
                    )}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="error">
                    Cancel
                </Button>
            </DialogActions>
        </Dialog>
    );
}