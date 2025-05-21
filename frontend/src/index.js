// index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import './index.css';
import { NotificationProvider } from './contexts/NotificationContext';

// Create a theme
const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2',
        },
        secondary: {
            main: '#dc004e',
        },
    },
    typography: {
        button: {
            textTransform: 'none',
        },
    },
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        
        <ThemeProvider theme={theme}>
        <NotificationProvider>
            <CssBaseline />
            <App />
        </NotificationProvider>
        </ThemeProvider>
    </React.StrictMode>
);
