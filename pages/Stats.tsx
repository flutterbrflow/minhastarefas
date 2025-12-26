import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../contexts/TaskContext';
import BottomNav from '../components/BottomNav';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, YAxis } from 'recharts';

const Stats: React.FC = () => {
  const navigate = useNavigate();
  const { tasks } = useTasks();

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status === 'pending').length;
  const inProgress = tasks.filter(t => t.status === 'in-progress').length;
  
  // Calculate percentage for circle
  const completedPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Pie Chart Data
  const statusData = [
      { name: 'Concluídas', value: completed, color: '#137fec' }, // Primary
      { name: 'Em andamento', value: inProgress, color: '#f97316' }, // Orange
      { name: 'Pendentes', value: pending, color: '#ef4444' } // Red
  ].filter(d => d.value > 0);
  
  // Handle empty state for pie chart to avoid rendering issues
  const hasStatusData = statusData.length > 0;
  const displayStatusData = hasStatusData ? statusData : [{ name: 'Vazio', value: 1, color: '#e2e8f0' }];

  // Priority Data (New Report)
  const priorityData = [
    { name: 'Alta', value: tasks.filter(t => t.priority === 'high').length, color: '#ef4444' },
    { name: 'Média', value: tasks.filter(t => t.priority === 'medium').length, color: '#f97316' },
    { name: 'Baixa', value: tasks.filter(t => t.priority === 'low').length, color: '#22c55e' }
  ].filter(d => d.value > 0);

  // Weekly Progress (Real Data: Last 7 Days)
  const getWeeklyData = () => {
      const data = [];
      const today = new Date();
      // Reset time to end of day to include all tasks from today
      today.setHours(23, 59, 59, 999);

      for (let i = 6; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const dateStr = d.toLocaleDateString('pt-BR', { weekday: 'short' });
          
          // Filter tasks due on this day (simplified logic using day/month/year match)
          const tasksForDay = tasks.filter(t => {
              const tDate = new Date(t.dueDate);
              return tDate.getDate() === d.getDate() && 
                     tDate.getMonth() === d.getMonth() && 
                     tDate.getFullYear() === d.getFullYear();
          });

          const completedCount = tasksForDay.filter(t => t.status === 'completed').length;
          const totalCount = tasksForDay.length;

          data.push({
              name: dateStr.charAt(0).toUpperCase() + dateStr.slice(1).replace('.', ''),
              completed: completedCount,
              pending: totalCount - completedCount
          });
      }
      return data;
  };

  const weeklyData = getWeeklyData();

  // Categories Data
  const categories = Array.from(new Set(tasks.map(t => t.category)));
  const categoryData = categories.map(cat => ({
      name: cat,
      count: tasks.filter(t => t.category === cat).length,
      completed: tasks.filter(t => t.category === cat && t.status === 'completed').length
  })).sort((a, b) => b.count - a.count); // Sort by most used

  return (
    <div className="bg-[#f0f4f8] dark:bg-background-dark text-[#111418] dark:text-white font-display antialiased min-h-screen flex flex-col relative overflow-x-hidden pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md shadow-sm transition-colors duration-300">
        <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => navigate(-1)} className="text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-full transition-colors active:scale-95">
                <span className="material-symbols-outlined text-xl">arrow_back_ios_new</span>
            </button>
            <h1 className="text-base font-bold leading-tight tracking-tight text-center flex-1 text-gray-900 dark:text-white">
                Relatórios
            </h1>
            <div className="w-10"></div>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-6 px-4 pt-6 pb-8">
        
        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-surface-dark p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total de Tarefas</p>
                <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">{total}</span>
                    {total > 0 && <span className="text-xs text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded font-medium">Ativas</span>}
                </div>
            </div>
            <div className="bg-white dark:bg-surface-dark p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Concluídas</p>
                <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">{completed}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${completedPercentage >= 50 ? 'text-green-500 bg-green-50 dark:bg-green-900/20' : 'text-orange-500 bg-orange-50 dark:bg-orange-900/20'}`}>
                        {completedPercentage}%
                    </span>
                </div>
            </div>
        </div>

        {/* Overview Chart (Status) */}
        <div className="bg-white dark:bg-surface-dark p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Status Geral</h2>
            </div>
            
            <div className="flex flex-col items-center justify-center">
                <div className="w-full h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={displayStatusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                startAngle={90}
                                endAngle={-270}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {displayStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} cornerRadius={6} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                 {/* Center Text Overlay - Positioned absolutely over the chart area */}
                 <div className="absolute mt-[-110px] pointer-events-none flex flex-col items-center">
                    <span className="text-sm text-gray-400 font-medium">Total</span>
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">{total}</span>
                </div>

                <div className="flex justify-center gap-4 mt-8 w-full flex-wrap">
                    {displayStatusData.filter(d => d.name !== 'Vazio').map((d, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
                            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                {d.name} ({d.value})
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* New: Priority Distribution Chart */}
        <div className="bg-white dark:bg-surface-dark p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Por Prioridade</h2>
            <div className="w-full h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priorityData} layout="vertical" margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
                        <XAxis type="number" hide />
                        <YAxis 
                            dataKey="name" 
                            type="category" 
                            axisLine={false} 
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                            width={50}
                        />
                        <Tooltip 
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#fff', color: '#000' }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                            {priorityData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Weekly Progress Bar Chart (Last 7 Days) */}
        <div className="bg-white dark:bg-surface-dark p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Atividade Recente (7 Dias)</h2>
            <div className="w-full h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData} barGap={4} margin={{ left: -20, right: 0, top: 0, bottom: 0 }}>
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#94a3b8', fontSize: 12 }} 
                            dy={10}
                        />
                         <YAxis 
                            hide
                        />
                        <Tooltip 
                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="completed" name="Concluídas" fill="#137fec" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="pending" name="Pendentes" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Categories List */}
        <div className="bg-white dark:bg-surface-dark p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
             <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Por Categoria</h2>
             <div className="flex flex-col gap-4">
                {categoryData.map((cat, idx) => (
                    <div key={idx} className="flex flex-col gap-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="font-medium text-gray-700 dark:text-gray-300">{cat.name}</span>
                            <span className="text-gray-400 font-medium">{cat.completed}/{cat.count}</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-indigo-500 rounded-full transition-all duration-500" 
                                style={{ width: `${cat.count > 0 ? (cat.completed/cat.count)*100 : 0}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
             </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
};

export default Stats;