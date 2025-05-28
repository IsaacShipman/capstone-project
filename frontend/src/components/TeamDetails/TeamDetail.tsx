import React, { useState } from 'react';
import { Team } from '../../types/Types';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Avatar,
    Button,
    TextField,
    Divider,
    Paper,
    useTheme,
    Snackbar,
    Alert,
    Select,
    SelectChangeEvent,
    MenuItem,
    FormControl,
    InputLabel,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import BusinessIcon from '@mui/icons-material/Business';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import SportsMotorsportsIcon from '@mui/icons-material/SportsMotorsports';
import DriveEtaIcon from '@mui/icons-material/DriveEta';
import BuildIcon from '@mui/icons-material/Build';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

interface TeamDetailProps {
    team: Team;
    onTeamUpdate?: (updatedTeam: Team) => void;
}

const TeamDetail: React.FC<TeamDetailProps> = ({ team, onTeamUpdate }) => {
    const theme = useTheme();
    const [isEditing, setIsEditing] = useState(false);
    const [editedTeam, setEditedTeam] = useState<Team>(team);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
    const { addNotification } = useNotification();

    const handleEditToggle = () => {
        if (isEditing) {
            setEditedTeam(team);
        }
        setIsEditing(!isEditing);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditedTeam({ ...editedTeam, [name]: value });
    };

    const handleSelectChange = (e: SelectChangeEvent<string>) => {
        const name = e.target.name as string;
        const value = e.target.value;
        setEditedTeam({ ...editedTeam, [name]: value });
    };

    const handleSave = async () => {
        try {
            const response = await axios.put(`/teams/${editedTeam.id}`, editedTeam);
            if (response.status === 200) {
                if (onTeamUpdate) {
                    onTeamUpdate(response.data);
                }
                setSnackbarMessage('Team details updated successfully!');
                setSnackbarSeverity('success');
                setIsEditing(false);
            }
        } catch (error) {
            console.error('Error updating team:', error);
            setSnackbarMessage('Failed to update team details');
            setSnackbarSeverity('error');
        }
        addNotification({
            type: 'success',
            message: `Team "${editedTeam.name}" has been updated successfully`,
        });
    };

    const fieldGroups = [
        {
            title: 'Team Information',
            icon: <BusinessIcon />,
            fields: [
                { name: 'name', label: 'Team Name', value: editedTeam.name || '', icon: undefined },
                {
                    name: 'team_manager',
                    label: 'Team Manager',
                    value: editedTeam.team_manager || '',
                    icon: undefined,
                },
                {
                    name: 'team_description',
                    label: 'Team description',
                    value: editedTeam.team_description || '',
                    icon: undefined,
                },
            ],
        },
        {
            title: 'Drivers',
            icon: <SportsMotorsportsIcon />,
            fields: [
                { name: 'driver1_name', label: 'Driver 1', value: editedTeam.driver1_name || '' },
                { name: 'driver2_name', label: 'Driver 2', value: editedTeam.driver2_name || '' },
            ],
        },
        {
            title: 'Vehicle Information',
            icon: <DriveEtaIcon />,
            fields: [
                {
                    name: 'vehicle_type',
                    label: 'Vehicle Type',
                    value: editedTeam.vehicle_type || '',
                    isDropdown: true,
                    options: [
                        { value: 'bike', label: 'Bike' },
                        { value: 'kart', label: 'Kart' },
                    ],
                },
                {
                    name: 'vehicle_class',
                    label: 'Vehicle Class',
                    value: editedTeam.vehicle_class || '',
                    isDropdown: true,
                    options: [
                        { value: 'open', label: 'Open' },
                        { value: 'standard', label: 'Standard' },
                    ],
                },
            ],
        },
    ];

    const textAreas = [
        {
            name: 'technical_specs',
            label: 'Technical Specifications',
            value: editedTeam.technical_specs || '',
            icon: <BuildIcon />,
        },
    ];

    const contactInfo = {
        title: 'Contact Information',
        icon: <PersonIcon />,
        fields: [
            {
                name: 'contact_email',
                label: 'Email',
                value: editedTeam.contact_email || '',
                icon: <EmailIcon fontSize="small" />,
            },
            {
                name: 'contact_phone',
                label: 'Phone',
                value: editedTeam.contact_phone || '',
                icon: <PhoneIcon fontSize="small" />,
            },
        ],
    };

    return (
        <Box className="h-[70dvh] overflow-y-auto list-scroll-container px-2">
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar
                        src={editedTeam.team_logo || ''}
                        sx={{ width: 80, height: 80, mr: 2, bgcolor: theme.palette.primary.main }}
                    >
                        {!editedTeam.team_logo && editedTeam.name?.charAt(0)}
                    </Avatar>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                        {isEditing ? (
                            <TextField
                                name="name"
                                value={editedTeam.name}
                                onChange={handleInputChange}
                                variant="outlined"
                                fullWidth
                                size="small"
                            />
                        ) : (
                            editedTeam.name
                        )}
                    </Typography>
                </Box>

                <Box>
                    {isEditing ? (
                        <>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<SaveIcon />}
                                onClick={handleSave}
                                sx={{ mr: 1 }}
                            >
                                Save
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                startIcon={<CancelIcon />}
                                onClick={handleEditToggle}
                            >
                                Cancel
                            </Button>
                        </>
                    ) : (
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<EditIcon />}
                            onClick={handleEditToggle}
                        >
                            Edit Details
                        </Button>
                    )}
                </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
                <Grid item xs={12} md={7}>
                    {fieldGroups.map((group, index) => (
                        <Card key={index} sx={{ mb: 3, boxShadow: 3 }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    {group.icon}
                                    <Typography
                                        variant="h6"
                                        component="h2"
                                        sx={{ ml: 1, fontWeight: 'bold' }}
                                    >
                                        {group.title}
                                    </Typography>
                                </Box>
                                <Divider sx={{ mb: 2 }} />
                                <Grid container spacing={2}>
                                    {group.fields.map((field, fieldIndex) => (
                                        <Grid item xs={12} sm={6} key={fieldIndex}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    mb: 1,
                                                }}
                                            >
                                                {'icon' in field && field.icon && (
                                                    <Box sx={{ mr: 1 }}>{field.icon}</Box>
                                                )}
                                                <Typography
                                                    variant="subtitle2"
                                                    color="textSecondary"
                                                >
                                                    {field.label}:
                                                </Typography>
                                            </Box>

                                            {isEditing ? (
                                                'isDropdown' in field && field.isDropdown ? (
                                                    <FormControl fullWidth size="small">
                                                        <Select
                                                            name={field.name}
                                                            value={field.value}
                                                            onChange={handleSelectChange}
                                                            displayEmpty
                                                            variant="outlined"
                                                        >
                                                            {field.options?.map((option) => (
                                                                <MenuItem
                                                                    key={option.value}
                                                                    value={option.value}
                                                                >
                                                                    {option.label}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                ) : (
                                                    <TextField
                                                        name={field.name}
                                                        value={field.value}
                                                        onChange={handleInputChange}
                                                        variant="outlined"
                                                        fullWidth
                                                        size="small"
                                                    />
                                                )
                                            ) : (
                                                <Typography variant="body1">
                                                    {field.value || 'Not specified'}
                                                </Typography>
                                            )}
                                        </Grid>
                                    ))}
                                </Grid>
                            </CardContent>
                        </Card>
                    ))}
                </Grid>

                <Grid item xs={12} md={5}>
                    {textAreas.map((area, index) => (
                        <Card key={index} sx={{ mb: 3, boxShadow: 3 }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    {area.icon}
                                    <Typography
                                        variant="h6"
                                        component="h2"
                                        sx={{ ml: 1, fontWeight: 'bold' }}
                                    >
                                        {area.label}
                                    </Typography>
                                </Box>
                                <Divider sx={{ mb: 2 }} />
                                {isEditing ? (
                                    <TextField
                                        name={area.name}
                                        value={area.value}
                                        onChange={handleInputChange}
                                        variant="outlined"
                                        fullWidth
                                        multiline
                                        rows={4}
                                    />
                                ) : (
                                    <Typography
                                        variant="body2"
                                        component="div"
                                        sx={{
                                            whiteSpace: 'pre-wrap',
                                            bgcolor: theme.palette.background.paper,
                                            p: 2,
                                            borderRadius: 1,
                                            minHeight: '100px',
                                        }}
                                    >
                                        {area.value || 'No information provided'}
                                    </Typography>
                                )}
                            </CardContent>
                        </Card>
                    ))}

                    {/* Add contact information card */}
                    <Card sx={{ mb: 3, boxShadow: 3 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                {contactInfo.icon}
                                <Typography
                                    variant="h6"
                                    component="h2"
                                    sx={{ ml: 1, fontWeight: 'bold' }}
                                >
                                    {contactInfo.title}
                                </Typography>
                            </Box>
                            <Divider sx={{ mb: 2 }} />
                            <Grid container spacing={2}>
                                {contactInfo.fields.map((field, fieldIndex) => (
                                    <Grid item xs={12} key={fieldIndex}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            {field.icon && <Box sx={{ mr: 1 }}>{field.icon}</Box>}
                                            <Typography variant="subtitle2" color="textSecondary">
                                                {field.label}:
                                            </Typography>
                                        </Box>
                                        {isEditing ? (
                                            <TextField
                                                name={field.name}
                                                value={field.value}
                                                onChange={handleInputChange}
                                                variant="outlined"
                                                fullWidth
                                                size="small"
                                            />
                                        ) : (
                                            <Typography variant="body1">
                                                {field.value || 'Not specified'}
                                            </Typography>
                                        )}
                                    </Grid>
                                ))}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default TeamDetail;
