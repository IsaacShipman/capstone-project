import React from 'react';
import {
    Box,
    Button,
    Modal,
    TextField,
    Select,
    MenuItem,
    InputLabel,
    FormControl,
    SelectChangeEvent,
} from '@mui/material';

interface CreateRaceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (raceData: {
        name: string;
        race_type: string;
        start_time: string;
        event_id: number;
    }) => void;
    raceData: {
        name: string;
        race_type: string;
        start_time: string;
        event_id: number;
    };
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    eventId: number;
}

const raceTypes = [
    { value: 'drag', label: 'Drag' },
    { value: 'agility', label: 'Agility' },
    { value: 'endurance', label: 'Endurance' },
]

const CreateRaceModal: React.FC<CreateRaceModalProps> = ({
    isOpen,
    onClose,
    onCreate,
    raceData,
    onInputChange,
    eventId,
}) => {
    const handleCreate = () => {
        onCreate({ ...raceData, event_id: eventId });
        onClose();
    };

    const handleSelectChange = (e: SelectChangeEvent) => {
        const { name, value } = e.target;
        onInputChange({
            target: { name, value },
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
                        top: 12,
                        right: 12,
                        minWidth: 'auto',
                        padding: 0,
                        fontSize: '1.2rem',
                        lineHeight: 1,
                    }}
                >
                    ✖
                </Button>
                <h2 className="text-xl font-bold mb-4 dark:text-white">Create New Race</h2>
                <TextField
                    label="Race Name"
                    name="name"
                    fullWidth
                    margin="normal"
                    value={raceData.name}
                    onChange={onInputChange}
                />
                <FormControl fullWidth margin="normal">
                    <InputLabel id="racetype-label">Race Type</InputLabel>
                    <Select
                        labelId="racetype-label"
                        name="race_type"
                        value={raceData.race_type}
                        label="Race Type"
                        onChange={handleSelectChange}
                    >
                        {raceTypes.map((type) => (
                            <MenuItem key={type.value} value={type.value}>
                                {type.label}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <TextField
                    label="Start Time"
                    name="start_time"
                    type="datetime-local"
                    fullWidth
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                    value={raceData.start_time}
                    onChange={onInputChange}
                />
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    className="mt-4"
                    onClick={handleCreate}
                    sx={{ mt: 2 }}
                >
                    Create Race
                </Button>
            </Box>
        </Modal>
    );
};

export default CreateRaceModal;