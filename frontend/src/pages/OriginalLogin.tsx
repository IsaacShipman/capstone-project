// // App.js
// import React, { useState, useEffect } from 'react';
// import {
//   Container,
//   Typography,
//   Box,
//   Button,
//   TextField,
//   Paper,
//   Table,
//   TableBody,
//   TableCell,
//   // TableContainer,
//   TableHead,
//   TableRow,
//   Grid,
//   MenuItem,
//   Select,
//   FormControl,
//   InputLabel,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogContentText,
//   DialogTitle,
//   CircularProgress,
//   Snackbar,
//   Alert
// } from '@mui/material';
// import DeleteIcon from '@mui/icons-material/Delete';
// import AddIcon from '@mui/icons-material/Add';

// function OriginalLogin() {

//   const [teams, setTeams] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [teamName, setTeamName] = useState('');
//   const [vehicleClass, setVehicleClass] = useState('');
//   const [openDialog, setOpenDialog] = useState(false);
//   const [teamToDelete, setTeamToDelete] = useState(null);
//   const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

//   const classOptions = ['Small', 'large (I forgot what the actual options were)'];

//   // Fetch teams when you load up the page
//   useEffect(() => {
//     fetchTeams();
//   }, []);

//   // Getting the teams from the backend no cap
//   const fetchTeams = async () => {
//     setLoading(true);
//     try {
//       const response = await fetch('http://localhost:8000/teams');
//       if (!response.ok) {
//         throw new Error('Failed to fetch teams');
//       }
//       const data = await response.json();
//       setTeams(data);
//     } catch (error) {
//       console.error('Error fetching teams:', error);
//       showNotification('Failed to load teams', 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleAddTeam = async (e) => {
//     e.preventDefault();

//     if (!teamName.trim() || !vehicleClass) {
//       showNotification('Team name and vehicle class are required', 'error');
//       return;
//     }

//     setLoading(true);
//     try {

//       const response = await fetch('http://localhost:8000/teams', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           team_name: teamName,
//           vehicle_class: vehicleClass,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Failed to add team');
//       }

//       // All just Clean up stuff
//       setTeamName('');
//       setVehicleClass('');

//       fetchTeams();
//       showNotification('Team added successfully!', 'success');
//     } catch (error) {
//       console.error('Error adding team:', error);
//       showNotification('Failed to add team', 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Probably dont need this but i added it any way
//   const confirmDelete = (team) => {
//     setTeamToDelete(team);
//     setOpenDialog(true);
//   };

//   const handleDeleteTeam = async () => {
//     setOpenDialog(false);
//     if (!teamToDelete) return;

//     setLoading(true);
//     try {
//       const response = await fetch(`http://localhost:8000/teams/${teamToDelete.id}`, {
//         method: 'DELETE',
//       });

//       if (!response.ok) {
//         throw new Error('Failed to delete team');
//       }

//       fetchTeams();
//       showNotification('Team deleted successfully!', 'success');
//     } catch (error) {
//       console.error('Error deleting team:', error);
//       showNotification('Failed to delete team', 'error');
//     } finally {
//       setLoading(false);
//       setTeamToDelete(null);
//     }
//   };

//   const showNotification = (message, severity) => {
//     setNotification({
//       open: true,
//       message,
//       severity
//     });
//   };

//   const handleCloseNotification = () => {
//     setNotification({ ...notification, open: false });
//   };

//   return (
//     <Container maxWidth="md">
//       <Box sx={{ my: 4 }}>
//         <Typography variant="h4" component="h1" gutterBottom align="center">
//           Team managment (No idea what to call this tbh)
//         </Typography>

//         <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
//           <Typography variant="h6" component="h2" gutterBottom>
//             Add New Team
//           </Typography>
//           <Box component="form" onSubmit={handleAddTeam}>
//             <Grid container spacing={2} alignItems="center">
//               <Grid item xs={12} md={5}>
//                 <TextField
//                   fullWidth
//                   label="Team Name"
//                   variant="outlined"
//                   value={teamName}
//                   onChange={(e) => setTeamName(e.target.value)}
//                   required
//                 />
//               </Grid>
//               <Grid item xs={12} md={5}>
//                 <FormControl fullWidth variant="outlined" required>
//                   <InputLabel>Vehicle Class</InputLabel>
//                   <Select
//                     value={vehicleClass}
//                     onChange={(e) => setVehicleClass(e.target.value)}
//                     label="Vehicle Class"
//                   >
//                     {classOptions.map((option) => (
//                       <MenuItem key={option} value={option}>
//                         {option}
//                       </MenuItem>
//                     ))}
//                   </Select>
//                 </FormControl>
//               </Grid>
//               <Grid item xs={12} md={2}>
//                 <Button
//                   type="submit"
//                   variant="contained"
//                   fullWidth
//                   disabled={loading}
//                   startIcon={loading ? <CircularProgress size={20} /> : <AddIcon />}
//                 >
//                   Add
//                 </Button>
//               </Grid>
//             </Grid>
//           </Box>
//         </Paper>

//         <Paper elevation={3} sx={{ p: 3 }}>
//           <Typography variant="h6" component="h2" gutterBottom>
//             Teams List
//           </Typography>
//           {loading && !teams.length ? (
//             <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
//               <CircularProgress />
//             </Box>
//           ) : (
//             <TableContainer>
//               <Table>
//                 <TableHead>
//                   <TableRow>
//                     <TableCell>ID</TableCell>
//                     <TableCell>Team Name</TableCell>
//                     <TableCell>Vehicle Class</TableCell>
//                     <TableCell align="right">Actions</TableCell>
//                   </TableRow>
//                 </TableHead>
//                 <TableBody>
//                   {teams.length > 0 ? (
//                     teams.map((team) => (
//                       <TableRow key={team.id}>
//                         <TableCell>{team.id}</TableCell>
//                         <TableCell>{team.team_name}</TableCell>
//                         <TableCell>{team.class}</TableCell>
//                         <TableCell align="right">
//                           <Button
//                             variant="contained"
//                             color="error"
//                             size="small"
//                             startIcon={<DeleteIcon />}
//                             onClick={() => confirmDelete(team)}
//                           >
//                             Delete
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                     ))
//                   ) : (
//                     <TableRow>
//                       <TableCell colSpan={4} align="center">
//                         No teams found. Add a team to get started.
//                       </TableCell>
//                     </TableRow>
//                   )}
//                 </TableBody>
//               </Table>
//             </TableContainer>
//           )}
//         </Paper>
//       </Box>

//       {/* Confirmation Dialog */}
//       <Dialog
//         open={openDialog}
//         onClose={() => setOpenDialog(false)}
//       >
//         <DialogTitle>Confirm Deletion</DialogTitle>
//         <DialogContent>
//           <DialogContentText>
//             Are you sure you want to delete the team "{teamToDelete?.team_name}"? This action cannot be undone.
//           </DialogContentText>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
//           <Button onClick={handleDeleteTeam} color="error" variant="contained">
//             Delete
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Notification */}
//       <Snackbar
//         open={notification.open}
//         autoHideDuration={6000}
//         onClose={handleCloseNotification}
//         anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
//       >
//         <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: '100%' }}>
//           {notification.message}
//         </Alert>
//       </Snackbar>
//     </Container>
//   );
// }

// export default OriginalLogin;
