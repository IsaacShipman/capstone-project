import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainPage from './pages/MainPage';
import Dashboard from './pages/Dashboard';
import TeamList from './pages/TeamList';
import TeamDetail from './pages/TeamDetail';
import EnergyMonitor from './pages/EnergyMonitor';
import Result from './pages/Result';
import Layout from './Layout';
import EventsList from './pages/EventsList';
import EventDetails from './pages/EventDetails';
import NotFoundPage from './pages/404Page';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<MainPage />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/events" element={<EventsList />} />
                    <Route path="/events/:eventId" element={<EventDetails />} />
                    <Route path="/events/:eventId/results" element={<Result />} />
                    <Route path="/events/:eventId/teams" element={<TeamList />} />
                    <Route path="/events/:eventId/teams/:teamId" element={<TeamDetail />} />

                    <Route path="/monitor" element={<EnergyMonitor />} />
                    <Route path="/result" element={<Result />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
