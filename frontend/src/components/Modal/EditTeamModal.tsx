import React from 'react';
import { Box, Button, Modal, TextField, Select, MenuItem, InputLabel, FormControl, SelectChangeEvent } from '@mui/material';

interface EditTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
    onEdit: (teamData: {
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

const vehicleTypes = ['kart', 'bike'];
const vehicleClasses = ['open', 'standard'];

const EditTeamModal: React.FC<EditTeamModalProps> = ({
    isOpen,
    onClose,
    onEdit,
    teamData,
    onInputChange,
}) => {
    const handleEdit = () => {
        onEdit(teamData);
        onClose();
    };

    const handleSelectChange = (e: SelectChangeEvent) => {
        const { name, value } = e.target;
        onInputChange({
            target: { name, value }
        } as React.ChangeEvent<HTMLInputElement>);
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
                <h2 className="text-xl font-bold mb-4">Edit Team</h2>
                <TextField
                    label="Team Name"
                    name="name"
                    fullWidth
                    margin="normal"
                    value={teamData.name}
                    onChange={onInputChange}
                />
                <FormControl fullWidth margin="normal">
                    <InputLabel id="vehicle-type-label">Vehicle Type</InputLabel>
                    <Select
                        labelId="vehicle-type-label"
                        name="vehicle_type"
                        value={teamData.vehicle_type}
                        label="Vehicle Type"
                        onChange={handleSelectChange}
                    >
                        {vehicleTypes.map((type) => (
                            <MenuItem key={type} value={type}>{type}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <FormControl fullWidth margin="normal">
                    <InputLabel id="vehicle-class-label">Vehicle Class</InputLabel>
                    <Select
                        labelId="vehicle-class-label"
                        name="vehicle_class"
                        value={teamData.vehicle_class}
                        label="Vehicle Class"
                        onChange={handleSelectChange}
                    >
                        {vehicleClasses.map((cls) => (
                            <MenuItem key={cls} value={cls}>{cls}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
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
                    onClick={handleEdit}
                >
                    Save Changes
                </Button>
            </Box>
        </Modal>
    );
};

export default EditTeamModal;