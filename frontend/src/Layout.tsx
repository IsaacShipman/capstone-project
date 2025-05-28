import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useThemeMode } from './contexts/ThemeContext';
import Sidebar from './components/navigation/Sidebar';
import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import Loading from './components/Responses/Loading';

export const getMuiTheme = (mode: 'light' | 'dark') => {
    return createTheme({
        palette: {
            mode,
            primary: { main: mode === 'dark' ? '#3f51b5' : '#1976d2' },
            secondary: { main: mode === 'dark' ? '#f50057' : '#d32f2f' },
            background: {
                default: mode === 'dark' ? '#121222' : '#eeeeff',
                paper: mode === 'dark' ? '#1e1e1e' : '#f8f8f8',
            },
            text: {
                primary: mode === 'dark' ? '#ffffff' : '#000000',
                secondary: mode === 'dark' ? '#aaaaaa' : '#555555',
            },
            info: { main: '#0288d1' },
            success: { main: '#2e7d32' },
            warning: { main: '#fbc02d' },
            error: { main: '#d32f2f' },
        },
        shape: {
            borderRadius: 4,
        },
        typography: {
            fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
            h5: {
                fontWeight: 700,
                fontSize: '1.25rem',
            },
            body1: {
                fontSize: '1rem',
            },
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        borderRadius: 8,
                        fontWeight: 600,
                    },
                },
            },
            MuiListItemButton: {
                styleOverrides: {
                    root: {
                        transition: 'background-color 0.2s',
                    },
                },
            },
            MuiMenu: {
                styleOverrides: {
                    paper: {
                        borderRadius: 8,
                        backgroundColor: mode === 'dark' ? '#2a2a2a' : '#ffffff',
                    },
                },
            },
            MuiAvatar: {
                styleOverrides: {
                    root: {
                        backgroundColor: mode === 'dark' ? '#1976d2' : '#eeeeee',
                        color: mode === 'dark' ? '#fff' : '#333',
                    },
                },
            },
        },
    });
};

const Layout: React.FC = () => {
    const { theme } = useThemeMode();
    const location = useLocation();
    const muiTheme = useMemo(() => getMuiTheme(theme ?? 'light'), [theme]);

    useEffect(() => {
        const pathToTitle: Record<string, string> = {
            '/dashboard': 'Dashboard',
            '/events': 'Events',
            '/events/:eventId': 'Event Details',
            '/events/:eventId/results': 'Results',
            '/events/:eventId/teams': 'Teams',
            '/events/:eventId/teams/:teamId': 'Team Details',
        };

        const page = pathToTitle[location.pathname] || '';
        document.title = page ? `EVolocity | ${page}` : 'EVolocity';
    }, [location.pathname]);

    if (!theme) {
        return null;
    }

    return (
        <ThemeProvider theme={muiTheme}>
            <div className="flex flex-col h-screen overflow-hidden">
                <div className="flex flex-1">
                    <Sidebar />
                    <div
                        className="flex-1 overflow-auto p-4"
                        style={{
                            background:
                                theme === 'dark'
                                    ? 'linear-gradient(135deg, #242838 0%, #23243a 100%)'
                                    : 'linear-gradient(135deg, #f3f3f3 0%, #d0d7df 100%)',
                        }}
                    >
                        <Outlet />
                    </div>
                </div>
            </div>
        </ThemeProvider>
    );
};

export default Layout;
