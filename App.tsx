import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { TaskProvider } from './contexts/TaskContext';
import Login from './pages/Login';
import Home from './pages/Home';
import TaskDetails from './pages/TaskDetails';
import CreateTask from './pages/CreateTask';
import Stats from './pages/Stats';
import Settings from './pages/Settings';
import AiAssistant from './pages/AiAssistant';
import Calendar from './pages/Calendar';

// Componente que força o redirecionamento para a Home ao carregar o app
const InitialRedirect = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redireciona imediatamente para /home, substituindo o histórico atual
    navigate('/home', { replace: true });
  }, []); // Executa apenas uma vez na montagem do componente

  return null;
};

const App: React.FC = () => {
  return (
    <TaskProvider>
      <Router>
        <InitialRedirect />
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/home" element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/task/:id" element={<TaskDetails />} />
          <Route path="/create" element={<CreateTask />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/ai-assistant" element={<AiAssistant />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </Router>
    </TaskProvider>
  );
};

export default App;