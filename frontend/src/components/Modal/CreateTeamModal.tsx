import React from 'react';
import { Box, Button, Modal, TextField } from '@mui/material';

interface CreateTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (teamData: {
        name: string;
        vehicle_type: string;
        vehicle_class: string;
        event_id: number;
        position?: number;
        lap_time?: number;
    }) => void;
    teamData: {
        name: string;
        vehicle_type: string;
        vehicle_class: string;
        event_id: number;
        position?: number;
        lap_time?: number;
    };
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const CreateTeamModal: React.FC<CreateTeamModalProps> = ({
    isOpen,
    onClose,
    onCreate,
    teamData,
    onInputChange,
}) => {
    const handleCreate = () => {
        onCreate(teamData);
        onClose();
    };

    return (
        <Modal open={isOpen} onClose={onClose}>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 400,
                    bgcolor: 'background.paper',
                    boxShadow: 24,
                    p: 4,
                    borderRadius: 2,
                }}
            >
                {/* Close Button */}
                <Button
                    onClick={onClose}
                    sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        minWidth: 'auto',
                        padding: 0,
                        fontSize: '1.2rem',
                        lineHeight: 1,
                    }}
                >
                    ✖
                </Button>

                <h2 className="text-xl font-bold mb-4">Create New Team</h2>
                <TextField
                    label="Team Name"
                    name="name"
                    fullWidth
                    margin="normal"
                    value={teamData.name}
                    onChange={onInputChange}
                />
                <TextField
                    label="Vehicle Type"
                    name="vehicle_type"
                    fullWidth
                    margin="normal"
                    value={teamData.vehicle_type}
                    onChange={onInputChange}
                />
                <TextField
                    label="Vehicle Class"
                    name="vehicle_class"
                    fullWidth
                    margin="normal"
                    value={teamData.vehicle_class}
                    onChange={onInputChange}
                />
                <TextField
                    label="Event ID"
                    name="event_id"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={teamData.event_id}
                    onChange={onInputChange}
                />
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    className="mt-4"
                    onClick={handleCreate}
                >
                    Create Team
                </Button>
            </Box>
        </Modal>
    );
};

export default CreateTeamModal;