import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import OriginalLogin from './components/OriginalLogin';
import MainPage from './components/MainPage';
import Dashboard from './components/Dashboard';
import TeamList from './components/TeamList';
import TeamDetail from './components/TeamDetail';
import EnergyMonitor from './components/EnergyMonitor';
import Result from './components/Result';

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