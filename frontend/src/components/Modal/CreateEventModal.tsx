import React from 'react';
import { Box, Button, Checkbox, FormControlLabel, Modal, TextField } from '@mui/material';

interface CreateEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (eventData: {
        name: string;
        date: string;
        location: string;
        description: string;
        is_ongoing: boolean;
    }) => void;
    eventData: {
        name: string;
        date: string;
        location: string;
        description: string;
        is_ongoing: boolean;
    };
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const CreateEventModal: React.FC<CreateEventModalProps> = ({
    isOpen,
    onClose,
    onCreate,
    eventData,
    onInputChange,
}) => {
    const handleCreate = () => {
        onCreate(eventData);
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

                <h2 className="text-xl font-bold mb-4">Create New Event</h2>
                <TextField
                    label="Event Name"
                    name="name"
                    fullWidth
                    margin="normal"
                    value={eventData.name}
                    onChange={onInputChange}
                />
                <TextField
                    label="Event Date"
                    name="date"
                    type="datetime-local"
                    fullWidth
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                    value={eventData.date}
                    onChange={onInputChange}
                />
                <TextField
                    label="Event Location"
                    name="location"
                    fullWidth
                    margin="normal"
                    value={eventData.location}
                    onChange={onInputChange}
                />
                <TextField
                    label="Event Description"
                    name="description"
                    fullWidth
                    margin="normal"
                    multiline
                    rows={3}
                    value={eventData.description}
                    onChange={onInputChange}
                />
                <FormControlLabel
                    control={
                        <Checkbox
                            name="is_ongoing"
                            checked={eventData.is_ongoing}
                            onChange={onInputChange}
                        />
                    }
                    label="Is Ongoing"
                />
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    className="mt-4"
                    onClick={handleCreate}
                >
                    Create Event
                </Button>
            </Box>
        </Modal>
    );
};

export default CreateEventModal;