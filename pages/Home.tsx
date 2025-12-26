import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../contexts/TaskContext';
import { Task, Priority, CATEGORIES_CONFIG } from '../types';
import BottomNav from '../components/BottomNav';

// Renamed filters as requested
type NewFilterType = 'Hoje' | 'Próximas' | 'Concluídas';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { tasks, toggleTaskStatus, deleteTask } = useTasks();
  const [filter, setFilter] = useState<NewFilterType>('Hoje');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Sorting Helper
  const sortByPriority = (a: Task, b: Task) => {
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  };

  // Grouping Logic
  const getTasksByPeriod = (taskList: Task[]) => {
    const overdue: Task[] = [];
    const morning: Task[] = [];
    const afternoon: Task[] = [];
    const night: Task[] = [];
    
    const now = new Date();

    taskList.forEach(task => {
      const taskDate = new Date(task.dueDate);
      
      // Check for overdue (only if filtering for "Hoje" or generally pending)
      if (task.status !== 'completed' && taskDate < now) {
          overdue.push(task);
          return;
      }

      // If it's not overdue (or is completed), categorize by time
      const hour = taskDate.getHours();
      if (hour >= 0 && hour < 12) morning.push(task);
      else if (hour >= 12 && hour < 18) afternoon.push(task);
      else night.push(task);
    });

    // Sort each bucket by Priority
    overdue.sort(sortByPriority);
    morning.sort(sortByPriority);
    afternoon.sort(sortByPriority);
    night.sort(sortByPriority);

    return { overdue, morning, afternoon, night };
  };

  const getFilteredTasks = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter by search query first
    let filtered = tasks.filter(t => 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        t.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Apply Tab Filters
    if (filter === 'Concluídas') {
        return filtered.filter(t => t.status === 'completed');
    }

    // Filter out completed for 'Hoje' and 'Próximas'
    filtered = filtered.filter(t => t.status !== 'completed');

    if (filter === 'Hoje') {
        return filtered.filter(task => {
            const taskDate = new Date(task.dueDate);
            const isToday = taskDate.getDate() === today.getDate() && 
                            taskDate.getMonth() === today.getMonth() && 
                            taskDate.getFullYear() === today.getFullYear();
            const isOverdue = taskDate < today; 
            return isToday || isOverdue;
        });
    } 
    
    if (filter === 'Próximas') {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return filtered.filter(task => {
            const taskDate = new Date(task.dueDate);
            return taskDate >= tomorrow;
        }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }

    return filtered;
  };

  const currentTasks = getFilteredTasks();
  const { overdue, morning, afternoon, night } = getTasksByPeriod(currentTasks);
  const showGrouping = filter !== 'Concluídas';

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm transition-colors shadow-sm dark:shadow-none border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between px-4 py-3 h-16">
          {!isSearchOpen ? (
              <>
                <div className="flex flex-col">
                    <h2 className="text-text-primary-light dark:text-white text-xl font-bold leading-tight tracking-tight">Minhas Tarefas</h2>
                    <p className="text-xs font-medium text-primary capitalize">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                </div>
                <div className="flex items-center justify-end gap-2">
                    <button 
                        onClick={() => setIsSearchOpen(true)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 text-text-primary-light dark:text-white transition-colors active:scale-95"
                    >
                    <span className="material-symbols-outlined text-[20px]">search</span>
                    </button>
                </div>
              </>
          ) : (
              <div className="flex items-center w-full gap-2 animate-in fade-in slide-in-from-right-4 duration-200">
                  <div className="relative flex-1">
                      <input 
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar tarefas..."
                        className="w-full h-10 pl-10 pr-4 rounded-xl bg-gray-100 dark:bg-gray-800 border-none text-sm focus:ring-2 focus:ring-primary text-gray-900 dark:text-white"
                      />
                      <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">search</span>
                  </div>
                  <button 
                    onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }}
                    className="text-sm font-medium text-primary px-2"
                  >
                      Cancelar
                  </button>
              </div>
          )}
        </div>

        {/* AI Call to Action */}
        {!isSearchOpen && (
            <div className="px-4 pb-3">
                <div 
                    onClick={() => navigate('/ai-assistant')}
                    className="w-full bg-gradient-to-r from-primary to-blue-600 rounded-xl px-4 py-3 shadow-lg shadow-blue-500/10 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform"
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-1.5 rounded-lg text-white backdrop-blur-sm">
                            <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                        </div>
                        <div className="text-white">
                            <h3 className="font-bold text-sm leading-tight">Assistente IA</h3>
                            <p className="text-blue-100 text-[10px] opacity-90">Planeje seu dia num toque</p>
                        </div>
                    </div>
                    <span className="material-symbols-outlined text-white/80 text-[20px]">chevron_right</span>
                </div>
            </div>
        )}

        {/* Filters */}
        <div className="px-4 pb-3">
          <div className="flex h-9 w-full items-center rounded-lg bg-gray-100 p-1 dark:bg-[#1c2630] transition-colors">
            {(['Hoje', 'Próximas', 'Concluídas'] as NewFilterType[]).map((f) => (
              <label key={f} className={`group flex h-full flex-1 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-semibold transition-all ${filter === f ? 'bg-white text-primary shadow-sm dark:bg-[#2a3441] dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                <span className="truncate">{f}</span>
                <input 
                    type="radio" 
                    name="filter-tasks" 
                    className="invisible w-0" 
                    checked={filter === f} 
                    onChange={() => setFilter(f)} 
                />
              </label>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pt-4">
        {currentTasks.length === 0 ? (
             <div className="text-center py-12 opacity-60">
                <div className="w-16 h-16 bg-gray-100 dark:bg-surface-dark rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-3xl text-gray-400">event_busy</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Nada por aqui</h3>
                <p className="text-sm text-gray-500">
                    {searchQuery ? 'Nenhum resultado encontrado.' : 'Nenhuma tarefa para este filtro.'}
                </p>
            </div>
        ) : (
            <div className="pb-4 space-y-6">
                {showGrouping ? (
                    <>
                        {overdue.length > 0 && (
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-red-500 mb-3 ml-1 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[16px]">warning</span> Atrasadas
                                </h3>
                                <div className="space-y-3">
                                    {overdue.map((task) => (
                                        <TaskItem 
                                            key={task.id} 
                                            task={task} 
                                            onToggle={() => toggleTaskStatus(task.id)} 
                                            onDelete={() => deleteTask(task.id)} 
                                            onClick={() => navigate(`/task/${task.id}`)} 
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {morning.length > 0 && (
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 ml-1 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[16px]">wb_sunny</span> Manhã
                                </h3>
                                <div className="space-y-3">
                                    {morning.map((task) => (
                                        <TaskItem 
                                            key={task.id} 
                                            task={task} 
                                            onToggle={() => toggleTaskStatus(task.id)} 
                                            onDelete={() => deleteTask(task.id)} 
                                            onClick={() => navigate(`/task/${task.id}`)} 
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {afternoon.length > 0 && (
                             <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 ml-1 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[16px]">light_mode</span> Tarde
                                </h3>
                                <div className="space-y-3">
                                    {afternoon.map((task) => (
                                        <TaskItem 
                                            key={task.id} 
                                            task={task} 
                                            onToggle={() => toggleTaskStatus(task.id)} 
                                            onDelete={() => deleteTask(task.id)} 
                                            onClick={() => navigate(`/task/${task.id}`)} 
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {night.length > 0 && (
                             <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 ml-1 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[16px]">bedtime</span> Noite
                                </h3>
                                <div className="space-y-3">
                                    {night.map((task) => (
                                        <TaskItem 
                                            key={task.id} 
                                            task={task} 
                                            onToggle={() => toggleTaskStatus(task.id)} 
                                            onDelete={() => deleteTask(task.id)} 
                                            onClick={() => navigate(`/task/${task.id}`)} 
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="space-y-3">
                        {currentTasks.map((task) => (
                            <TaskItem 
                                key={task.id} 
                                task={task} 
                                onToggle={() => toggleTaskStatus(task.id)} 
                                onDelete={() => deleteTask(task.id)} 
                                onClick={() => navigate(`/task/${task.id}`)} 
                            />
                        ))}
                    </div>
                )}
            </div>
        )}
      </main>

      {/* FABs */}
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

const TaskItem: React.FC<{ task: Task, onToggle: () => void, onDelete: () => void, onClick: () => void }> = ({ task, onToggle, onDelete, onClick }) => {
    const timeString = new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';
    const isHighPriority = task.priority === 'high';
    
    // Subtask calculation
    const totalSubtasks = task.subtasks?.length || 0;
    const completedSubtasks = task.subtasks?.filter(s => s.completed).length || 0;
    const hasSubtasks = totalSubtasks > 0;
    const progressPercent = hasSubtasks ? (completedSubtasks / totalSubtasks) * 100 : 0;

    const categoryConfig = CATEGORIES_CONFIG[task.category] || CATEGORIES_CONFIG['Geral'];

    return (
        <div 
            onClick={onClick}
            className="relative bg-surface-light dark:bg-surface-dark rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all active:scale-[0.99] cursor-pointer group"
        >
            <div className="flex items-start gap-4">
                {/* Checkbox */}
                <div 
                    className="mt-0.5 shrink-0" 
                    onClick={(e) => { e.stopPropagation(); onToggle(); }}
                >
                    <div className={`
                        w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200
                        ${task.status === 'completed' 
                            ? 'bg-primary border-primary scale-110' 
                            : 'border-gray-300 dark:border-gray-600 hover:border-primary dark:hover:border-primary bg-transparent'
                        }
                    `}>
                        {task.status === 'completed' && <span className="material-symbols-outlined text-white text-[16px] font-bold">check</span>}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    {/* Header: Title + Priority */}
                    <div className="flex justify-between items-start gap-2">
                        <h4 className={`text-base font-semibold leading-snug text-gray-900 dark:text-white truncate ${task.status === 'completed' ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                            {task.title}
                        </h4>
                        
                        <div className="flex items-center gap-2 shrink-0">
                            {isHighPriority && task.status !== 'completed' && (
                                <span className="flex items-center gap-1 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                                    <span className="material-symbols-outlined text-[14px]">flag</span>
                                    Alta
                                </span>
                            )}
                            {/* Delete Action (Top Right) */}
                             <button 
                                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                                className="opacity-0 group-hover:opacity-100 p-1 -mt-1 -mr-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                            >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                        </div>
                    </div>

                    {/* Subtask Progress Bar (Visible if exists) */}
                    {hasSubtasks && (
                        <div className="w-full mt-1 mb-1">
                            <div className="flex justify-between items-center text-[10px] text-gray-500 dark:text-gray-400 mb-1">
                                <span className="font-medium flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">checklist</span>
                                    {completedSubtasks}/{totalSubtasks}
                                </span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full transition-all duration-500 ${completedSubtasks === totalSubtasks ? 'bg-green-500' : 'bg-primary'}`}
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                            </div>
                        </div>
                    )}

                    {/* Metadata Footer: Category & Time */}
                    <div className="flex items-center gap-3 mt-1.5">
                        {/* Category Chip */}
                        <div className={`flex items-center gap-1.5 pr-3 py-0.5 rounded-full max-w-[50%]`}>
                             <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${categoryConfig.bg}`}>
                                <span className={`material-symbols-outlined text-[12px] ${categoryConfig.color}`}>{categoryConfig.icon}</span>
                             </div>
                             <span className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">{task.category}</span>
                        </div>

                        {/* Divider */}
                        <div className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></div>

                        {/* Time */}
                        <div className={`flex items-center gap-1 text-xs font-medium ${isOverdue ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                            <span className="material-symbols-outlined text-[14px]">{isOverdue ? 'error' : 'schedule'}</span>
                            <span>{timeString}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;