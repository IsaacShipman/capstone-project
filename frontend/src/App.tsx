import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import TeamList from './pages/TeamList';
import TeamDetail from './pages/TeamDetail';
import EnergyMonitor from './pages/EnergyMonitor';
import Layout from './Layout';
import EventsList from './pages/EventsList';
import EventDetails from './pages/EventDetails';
import NotFoundPage from './pages/404Page';
import RacesList from './pages/RacesList';
import RaceDetails from './pages/RaceDetails';
import { ThemeProviderWrapper } from './contexts/ThemeContext';
import EventLeaderboard from './pages/EventLeaderboard';

function App() {
    return (
        <BrowserRouter>
            <ThemeProviderWrapper>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/events" element={<EventsList />} />
                        <Route path="/events/:eventId" element={<EventDetails />} />
                        <Route path="/events/:eventId/leaderboard" element={<EventLeaderboard />} />
                        <Route path="/events/:eventId/teams" element={<TeamList />} />
                        <Route path="/events/:eventId/teams/:teamId" element={<TeamDetail />} />

                        <Route path="/events/:eventId/races" element={<RacesList />} />
                        <Route path="/events/:eventId/races/:raceId" element={<RaceDetails />} />

                        <Route path="/monitors" element={<EnergyMonitor />} />
                    </Route>
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </ThemeProviderWrapper>
        </BrowserRouter>
    );
}

export default App;
