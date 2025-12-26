import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../contexts/TaskContext';
import { CATEGORIES_CONFIG } from '../types';
import BottomNav from '../components/BottomNav';

const Calendar: React.FC = () => {
  const navigate = useNavigate();
  const { tasks } = useTasks();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Helper to compare dates (ignoring time)
  const isSameDay = (d1: Date, d2: Date) => {
      return d1.getDate() === d2.getDate() && 
             d1.getMonth() === d2.getMonth() && 
             d1.getFullYear() === d2.getFullYear();
  };

  // Calendar Generation Logic
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { days, firstDay };
  };

  const { days, firstDay } = getDaysInMonth(currentMonth);
  const daysArray = Array.from({ length: days }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  const changeMonth = (offset: number) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + offset);
    setCurrentMonth(newMonth);
  };

  // Check if a specific day has tasks
  const hasTasksOnDay = (day: number) => {
      return tasks.some(task => {
          const tDate = new Date(task.dueDate);
          return tDate.getDate() === day && 
                 tDate.getMonth() === currentMonth.getMonth() && 
                 tDate.getFullYear() === currentMonth.getFullYear();
      });
  };

  // Get tasks for the *Selected Date* sorted by time
  const getTasksForSelectedDate = () => {
      return tasks.filter(task => isSameDay(new Date(task.dueDate), selectedDate))
                  .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  };

  const selectedDayTasks = getTasksForSelectedDate();

  // Custom capitalization to keep 'de' lowercase
  const formattedMonthTitle = (() => {
      const s = currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      // Capitalize first letter only
      return s.charAt(0).toUpperCase() + s.slice(1);
  })();

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display antialiased overflow-x-hidden pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-center px-4 py-3 h-16 relative">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Calendário</h2>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Calendar View */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-surface-light dark:bg-surface-dark shadow-sm z-10">
            <div className="flex items-center justify-between mb-4">
                <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"><span className="material-symbols-outlined">chevron_left</span></button>
                <span className="font-bold text-lg text-gray-900 dark:text-white">
                    {formattedMonthTitle}
                </span>
                <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"><span className="material-symbols-outlined">chevron_right</span></button>
            </div>
            
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
                    <span key={d} className="text-xs font-bold text-gray-400 dark:text-gray-500">{d}</span>
                ))}
            </div>
            
            <div className="grid grid-cols-7 gap-1">
                {blanks.map(b => <div key={`blank-${b}`} className="aspect-square" />)}
                {daysArray.map(day => {
                    const isSelected = selectedDate.getDate() === day && 
                                     selectedDate.getMonth() === currentMonth.getMonth() && 
                                     selectedDate.getFullYear() === currentMonth.getFullYear();
                    
                    const isToday = new Date().getDate() === day && new Date().getMonth() === currentMonth.getMonth() && new Date().getFullYear() === currentMonth.getFullYear();
                    const hasTask = hasTasksOnDay(day);

                    return (
                        <button
                            key={day}
                            onClick={() => {
                                const newDate = new Date(currentMonth);
                                newDate.setDate(day);
                                setSelectedDate(newDate);
                            }}
                            className={`
                                aspect-square rounded-full flex flex-col items-center justify-center relative transition-all
                                ${isSelected 
                                    ? 'bg-primary text-white font-bold shadow-lg shadow-primary/30' 
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                                }
                                ${isToday && !isSelected ? 'text-primary font-bold bg-primary/5' : ''}
                            `}
                        >
                            <span className="text-sm z-10">{day}</span>
                            {hasTask && !isSelected && (
                                <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary/70"></span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Selected Date Header */}
        <div className="px-5 py-4 bg-gray-50/50 dark:bg-black/20 sticky top-[64px] z-0 backdrop-blur-sm">
             <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {selectedDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
             </h3>
        </div>

        {/* Timeline List */}
        <div className="flex-1 px-4 pb-20 pt-2">
            {selectedDayTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 opacity-50">
                     <span className="material-symbols-outlined text-4xl text-gray-300 dark:text-gray-600 mb-2">event_available</span>
                     <p className="text-sm text-gray-500">Agenda livre.</p>
                     <button onClick={() => navigate('/create')} className="mt-4 text-primary font-semibold text-sm hover:underline">Criar nova tarefa</button>
                </div>
            ) : (
                <div className="flex flex-col">
                    {selectedDayTasks.map((task, idx) => {
                         const categoryConfig = CATEGORIES_CONFIG[task.category] || CATEGORIES_CONFIG['Geral'];
                         const isLast = idx === selectedDayTasks.length - 1;
                         const timeString = new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                         const isHighPriority = task.priority === 'high';

                         return (
                            <div key={task.id} className="flex gap-4 group" onClick={() => navigate(`/task/${task.id}`)}>
                                {/* Time Column */}
                                <div className="w-12 shrink-0 text-right pt-5">
                                    <span className={`text-sm font-bold block ${task.status === 'completed' ? 'text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                                        {timeString}
                                    </span>
                                </div>

                                {/* Timeline Line & Dot */}
                                <div className="relative flex flex-col items-center w-4 shrink-0">
                                    {/* Line */}
                                    <div className={`absolute top-0 w-[2px] bg-gray-200 dark:bg-gray-800 ${isLast ? 'h-6' : 'bottom-0'}`}></div>
                                    {/* Dot */}
                                    <div className={`w-3.5 h-3.5 rounded-full mt-6 z-10 border-[3px] border-background-light dark:border-background-dark transition-colors ${
                                        task.status === 'completed' 
                                            ? 'bg-gray-400' 
                                            : (isHighPriority ? 'bg-red-500' : 'bg-primary')
                                    }`}></div>
                                </div>

                                {/* Task Card */}
                                <div className="flex-1 pb-6 pt-2 min-w-0">
                                    <div className={`bg-surface-light dark:bg-surface-dark rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all cursor-pointer active:scale-[0.99] ${task.status === 'completed' ? 'opacity-75' : ''}`}>
                                        <div className="flex justify-between items-start mb-2 gap-2">
                                            <h4 className={`text-base font-semibold leading-snug truncate ${task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}>
                                                {task.title}
                                            </h4>
                                            
                                            {isHighPriority && task.status !== 'completed' && (
                                                <span className="shrink-0 flex items-center gap-1 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                                                    <span className="material-symbols-outlined text-[14px]">flag</span>
                                                </span>
                                            )}
                                        </div>
                                        
                                        {task.subtasks && task.subtasks.length > 0 && (
                                            <div className="mb-2">
                                                <div className="flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400">
                                                    <span className="material-symbols-outlined text-[12px]">checklist</span>
                                                    {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                                                </div>
                                            </div>
                                        )}

                                        {/* Footer: Just Category now since Time is on the left */}
                                        <div className="flex items-center gap-2 mt-1">
                                            <div className={`flex items-center gap-1.5 py-0.5 rounded-full`}>
                                                 <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${categoryConfig.bg}`}>
                                                    <span className={`material-symbols-outlined text-[10px] ${categoryConfig.color}`}>{categoryConfig.icon}</span>
                                                 </div>
                                                 <span className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">{task.category}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                         );
                    })}
                </div>
            )}
        </div>
      </main>

      {/* FAB - Consistent with Home Screen */}
      <div className="fixed bottom-20 right-5 z-40 flex flex-col gap-3">
        <button 
            onClick={() => navigate('/create')}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-xl shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
        >
            <span className="material-symbols-outlined" style={{ fontSize: '30px' }}>add</span>
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default Calendar;