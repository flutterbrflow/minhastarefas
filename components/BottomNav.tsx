import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 z-50 w-full bg-surface-light dark:bg-surface-dark border-t border-gray-200 dark:border-gray-800 pb-safe pt-2 px-6 flex justify-between items-center text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark safe-area-bottom">
      <button 
        onClick={() => navigate('/home')}
        className={`flex flex-col items-center gap-1 p-2 transition-colors ${isActive('/home') ? 'text-primary' : 'hover:text-primary'}`}
      >
        <span className={`material-symbols-outlined text-2xl ${isActive('/home') ? 'fill-1' : ''}`}>check_box</span>
        <span>Tarefas</span>
      </button>
      <button 
        onClick={() => navigate('/calendar')}
        className={`flex flex-col items-center gap-1 p-2 transition-colors ${isActive('/calendar') ? 'text-primary' : 'hover:text-primary'}`}
      >
        <span className={`material-symbols-outlined text-2xl ${isActive('/calendar') ? 'fill-1' : ''}`}>calendar_month</span>
        <span>Calendário</span>
      </button>
      <button 
        onClick={() => navigate('/stats')}
        className={`flex flex-col items-center gap-1 p-2 transition-colors ${isActive('/stats') ? 'text-primary' : 'hover:text-primary'}`}
      >
        <span className={`material-symbols-outlined text-2xl ${isActive('/stats') ? 'fill-1' : ''}`}>bar_chart</span>
        <span>Relatórios</span>
      </button>
      <button 
        onClick={() => navigate('/settings')}
        className={`flex flex-col items-center gap-1 p-2 transition-colors ${isActive('/settings') ? 'text-primary' : 'hover:text-primary'}`}
      >
        <span className={`material-symbols-outlined text-2xl ${isActive('/settings') ? 'fill-1' : ''}`}>settings</span>
        <span>Ajustes</span>
      </button>
    </nav>
  );
};

export default BottomNav;