import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTasks } from '../contexts/TaskContext';
import { Status } from '../types';

const TaskDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTaskById, toggleTaskStatus, deleteTask, toggleSubtask } = useTasks();
  const task = id ? getTaskById(id) : undefined;

  // Handle "Not Found" state (e.g., after deletion or invalid ID)
  if (!task) {
      return (
        <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display antialiased">
            {/* Standard Header with Back Arrow */}
            <header className="sticky top-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors">
                <div className="flex items-center px-4 h-14">
                    <button 
                        onClick={() => navigate('/home')} 
                        className="flex items-center justify-center w-10 h-10 -ml-2 rounded-full text-gray-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all"
                    >
                        <span className="material-symbols-outlined text-[24px]">arrow_back_ios_new</span>
                    </button>
                    <h1 className="text-base font-semibold ml-2 text-gray-900 dark:text-white">Voltar</h1>
                </div>
            </header>

            {/* Error Content */}
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center -mt-20">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 text-gray-400">
                    <span className="material-symbols-outlined text-4xl">search_off</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Tarefa não encontrada</h2>
                <p className="text-gray-500 dark:text-gray-400 max-w-xs leading-relaxed">
                    Esta tarefa pode ter sido excluída ou o link está incorreto.
                </p>
                <button 
                    onClick={() => navigate('/home')}
                    className="mt-8 px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/25 active:scale-95 transition-all"
                >
                    Ir para o Início
                </button>
            </div>
        </div>
      );
  }

  const handleDelete = () => {
      deleteTask(task.id);
      // Use 'replace: true' to avoid back-button loops after deletion
      navigate('/home', { replace: true });
  };

  const handleEdit = () => {
      navigate('/create', { state: { taskToEdit: task } });
  };

  const formattedDate = new Date(task.dueDate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
  const formattedTime = new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Helper for Status UI
  const getStatusConfig = (s: Status) => {
    switch(s) {
        case 'completed': 
            return { 
                label: 'Concluída', 
                style: 'bg-green-100 dark:bg-green-500/20 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-300', 
                icon: 'check_circle',
            };
        case 'in-progress': 
            return { 
                label: 'Em andamento', 
                style: 'bg-blue-50 dark:bg-blue-500/20 border-blue-100 dark:border-blue-500/30 text-blue-700 dark:text-blue-300', 
                icon: 'schedule',
            };
        default: 
            return { 
                label: 'Pendente', 
                style: 'bg-gray-100 dark:bg-gray-500/20 border-gray-200 dark:border-gray-500/30 text-gray-700 dark:text-gray-300', 
                icon: 'pending',
            };
    }
  };

  const statusConfig = getStatusConfig(task.status);

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display antialiased selection:bg-primary/30">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors">
        <div className="flex items-center justify-between px-4 h-14">
          <button onClick={() => navigate('/home')} className="flex items-center justify-center w-10 h-10 -ml-2 rounded-full text-gray-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all">
            <span className="material-symbols-outlined text-[24px]">arrow_back_ios_new</span>
          </button>
          <h1 className="text-base font-semibold text-gray-900 dark:text-white">Detalhes da Tarefa</h1>
          <button 
            onClick={handleEdit}
            className="flex items-center justify-center w-10 h-10 -mr-2 rounded-full text-primary hover:bg-primary/10 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[24px]">edit</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-32">
        <div className="px-5 pt-6 pb-4">
            <h2 className="text-2xl md:text-3xl font-bold leading-tight text-gray-900 dark:text-white break-words">
                {task.title}
            </h2>
        </div>

        {/* Chips */}
        <div className="px-5 pb-6 flex flex-wrap gap-3">
            {/* Status Chip */}
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${statusConfig.style}`}>
                <span className="material-symbols-outlined text-[18px]">{statusConfig.icon}</span>
                <span className="text-sm font-medium">{statusConfig.label}</span>
            </div>
            {/* Priority Chip */}
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
                task.priority === 'high' 
                    ? 'bg-red-100 dark:bg-red-500/20 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300' 
                    : task.priority === 'medium'
                        ? 'bg-orange-100 dark:bg-orange-500/20 border-orange-200 dark:border-orange-500/30 text-orange-700 dark:text-orange-300'
                        : 'bg-green-100 dark:bg-green-500/20 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-300'
            }`}>
                <span className="material-symbols-outlined text-[18px]">flag</span>
                <span className="text-sm font-medium capitalize">{task.priority === 'low' ? 'Prioridade Baixa' : (task.priority === 'medium' ? 'Prioridade Média' : 'Prioridade Alta')}</span>
            </div>
        </div>

        {/* Details Group */}
        <div className="px-4 mb-6">
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
                <div className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-default">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/20 shrink-0 text-blue-600 dark:text-blue-400">
                        <span className="material-symbols-outlined">calendar_month</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Data de Vencimento</p>
                        <p className="text-base text-gray-900 dark:text-white font-medium truncate">{formattedDate}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-default">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-500/20 shrink-0 text-purple-600 dark:text-purple-400">
                        <span className="material-symbols-outlined">schedule</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Horário</p>
                        <p className="text-base text-gray-900 dark:text-white font-medium truncate">{formattedTime}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-default">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-50 dark:bg-green-500/20 shrink-0 text-green-600 dark:text-green-400">
                        <span className="material-symbols-outlined">folder_open</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Categoria</p>
                        <p className="text-base text-gray-900 dark:text-white font-medium truncate">{task.category}</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Subtasks */}
        {task.subtasks && task.subtasks.length > 0 && (
            <div className="px-5 mb-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Sub-tarefas</h3>
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    {task.subtasks.map(subtask => (
                        <div key={subtask.id} className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer" onClick={() => toggleSubtask(task.id, subtask.id)}>
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${subtask.completed ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-600'}`}>
                                {subtask.completed && <span className="material-symbols-outlined text-white text-xs">check</span>}
                            </div>
                            <span className={`text-base flex-1 ${subtask.completed ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}>
                                {subtask.title}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* Description */}
        <div className="px-5 mb-8">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Descrição</h3>
            <div className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
                <p className="text-base text-gray-700 dark:text-gray-300 leading-8 whitespace-pre-wrap font-normal">
                    {task.description || "Sem descrição."}
                </p>
            </div>
        </div>
      </main>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 z-20">
        <div className="max-w-3xl mx-auto flex flex-col gap-3">
            <button 
                onClick={() => toggleTaskStatus(task.id)}
                className={`w-full flex items-center justify-center gap-2 h-12 rounded-xl font-bold shadow-lg transition-all transform active:scale-[0.98] ${task.status === 'completed' ? 'bg-gray-500 text-white' : 'bg-primary hover:bg-blue-600 text-white shadow-blue-500/30'}`}
            >
                <span className="material-symbols-outlined">{task.status === 'completed' ? 'undo' : 'check_circle'}</span>
                <span>{task.status === 'completed' ? 'Reabrir Tarefa' : 'Marcar como Concluída'}</span>
            </button>
            <button 
                onClick={handleDelete}
                className="w-full flex items-center justify-center gap-2 h-10 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg font-medium transition-colors text-sm"
            >
                <span className="material-symbols-outlined text-[20px]">delete</span>
                <span>Excluir Tarefa</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;