import React from 'react';
import { Box, Button, Modal, TextField } from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

interface EditEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onEdit: (eventData: {
        name: string;
        date: string;
        location: string;
        description: string;
    }) => void;
    eventData: {
        name: string;
        date: string;
        location: string;
        description: string;
    };
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const EditEventModal: React.FC<EditEventModalProps> = ({
    isOpen,
    onClose,
    onEdit,
    eventData,
    onInputChange,
}) => {
    const handleEdit = () => {
        onEdit(eventData);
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
                <h2 className="text-xl font-bold mb-4 dark:text-white">Edit Event</h2>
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
                    value={eventData.date ? eventData.date.slice(0, 16) : ''}
                    onChange={onInputChange}
                    slotProps={{ inputLabel: { shrink: true, color: 'primary' } }}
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

export default EditEventModal;
