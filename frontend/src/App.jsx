import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import OriginalLogin from './pages/OriginalLogin';
import MainPage from './pages/MainPage';
import Dashboard from './pages/Dashboard';
import TeamList from './pages/TeamList';
import TeamDetail from './pages/TeamDetail';
import EnergyMonitor from './pages/EnergyMonitor';
import Result from './pages/Result';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/teams" element={<TeamList />} />
        <Route path="/teams/:teamId" element={<TeamDetail />} />
        <Route path="/monitor" element={<EnergyMonitor />} />
        <Route path="/result" element={<Result />} />
        <Route path="*" element={<h1>404 - Page not found</h1>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
