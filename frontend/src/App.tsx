import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainPage from './pages/MainPage';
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
import Result from './pages/Result';
import { ThemeProviderWrapper } from './contexts/ThemeContext';

function App() {
    return (
        <BrowserRouter>
            <ThemeProviderWrapper>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<MainPage />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/events" element={<EventsList />} />
                        <Route path="/events/:eventId" element={<EventDetails />} />
                        <Route path="/events/:eventId/teams" element={<TeamList />} />
                        <Route path="/events/:eventId/teams/:teamId" element={<TeamDetail />} />

                        <Route path="/events/:eventId/races" element={<RacesList />} />
                        <Route path="/events/:eventId/races/:raceId" element={<RaceDetails />} />

                        <Route path="/monitors" element={<EnergyMonitor />} />
                        <Route path="/results" element={<Result />} />
                    </Route>
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </ThemeProviderWrapper>
        </BrowserRouter>
    );
}

export default App;
