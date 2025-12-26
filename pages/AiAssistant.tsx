import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateTaskSuggestions } from '../services/geminiService';
import { AiSuggestion } from '../types';
import { useTasks } from '../contexts/TaskContext';

const AiAssistant: React.FC = () => {
  const navigate = useNavigate();
  const { addTask } = useTasks();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>([]);
  const [error, setError] = useState('');
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    setSuggestions([]);
    setSelectedIndices(new Set());
    
    try {
        const results = await generateTaskSuggestions(prompt);
        setSuggestions(results);
        // Auto-select all by default for better UX
        const allIndices = new Set(results.map((_, i) => i));
        setSelectedIndices(allIndices);
    } catch (e) {
        setError('Ocorreu um erro ao gerar sugestões.');
    } finally {
        setLoading(false);
    }
  };

  const handleToggleSelection = (index: number) => {
      const newSelection = new Set(selectedIndices);
      if (newSelection.has(index)) {
          newSelection.delete(index);
      } else {
          newSelection.add(index);
      }
      setSelectedIndices(newSelection);
  };

  const handleCreateSelected = () => {
      const selectedSuggestions = suggestions.filter((_, i) => selectedIndices.has(i));
      
      if (selectedSuggestions.length === 0) return;

      // Bundle suggestions into one task with subtasks
      // Use the User Prompt as the Task Title
      // Use the suggestions as subtasks
      
      const subtasks = selectedSuggestions.map(s => ({
          title: s.title + (s.description ? ` - ${s.description}` : ''),
      }));

      // Navigate to Create Task with pre-filled data including subtasks
      navigate('/create', {
          state: {
              initialTitle: prompt.length > 50 ? prompt.substring(0, 50) + '...' : prompt,
              initialDescription: `Planejamento gerado por IA para: ${prompt}`,
              initialSubtasks: subtasks
          }
      });
  };

  const handleCustomizeOne = (suggestion: AiSuggestion) => {
      navigate('/create', { 
          state: { 
              initialTitle: suggestion.title,
              initialDescription: suggestion.description
          }
      });
  };

  return (
    <div className="bg-background-light dark:bg-background-dark text-[#111418] dark:text-white font-display antialiased min-h-screen flex flex-col relative overflow-x-hidden">
      <header className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
        <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => navigate(-1)} className="text-primary text-base font-medium active:opacity-70 transition-opacity">
                Cancelar
            </button>
            <h1 className="text-base font-bold leading-tight tracking-tight text-center flex-1 text-gray-900 dark:text-white">
                Assistente IA
            </h1>
            <div className="w-[60px]"></div>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-6 px-4 pt-8 pb-32">
        {!suggestions.length && !loading && (
            <>
                <div className="flex flex-col items-center justify-center gap-4 py-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-2 animate-pulse">
                        <span className="material-symbols-outlined text-4xl text-primary">auto_awesome</span>
                    </div>
                    <div className="text-center space-y-2 max-w-xs mx-auto">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">O que você deseja realizar?</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Descreva sua meta e a IA criará uma lista de tarefas detalhadas para você.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1" htmlFor="task-input">
                        Descrição da Meta
                    </label>
                    <div className="relative group">
                        <textarea 
                            autoFocus
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="w-full bg-surface-light dark:bg-surface-dark rounded-xl border-none text-lg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary/50 min-h-[160px] p-5 resize-none transition-all shadow-sm" 
                            id="task-input" 
                            placeholder="Ex: Planejar uma viagem de fim de semana para a praia..."
                        ></textarea>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider ml-1">
                        Sugestões Rápidas
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {['✈️ Planejar férias', '💪 Rotina de treino', '📚 Plano de estudos', '🎉 Organizar festa'].map(s => (
                            <button 
                                key={s}
                                onClick={() => setPrompt(s.substring(3))}
                                className="bg-surface-light dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            </>
        )}

        {loading && (
            <div className="flex flex-col items-center justify-center flex-1 h-full py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400 animate-pulse">Gerando plano de ação...</p>
            </div>
        )}

        {suggestions.length > 0 && (
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Passos Sugeridos</h3>
                    <button 
                        onClick={() => selectedIndices.size === suggestions.length ? setSelectedIndices(new Set()) : setSelectedIndices(new Set(suggestions.map((_, i) => i)))}
                        className="text-sm text-primary font-semibold"
                    >
                        {selectedIndices.size === suggestions.length ? 'Desmarcar todos' : 'Marcar todos'}
                    </button>
                </div>
                
                <div className="flex flex-col gap-3">
                    {suggestions.map((suggestion, index) => {
                        const isSelected = selectedIndices.has(index);
                        return (
                            <div 
                                key={index}
                                onClick={() => handleToggleSelection(index)}
                                className={`bg-surface-light dark:bg-surface-dark p-4 rounded-xl border transition-all cursor-pointer flex gap-4 ${isSelected ? 'border-primary ring-1 ring-primary/50' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}
                            >
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${isSelected ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-600'}`}>
                                    {isSelected && <span className="material-symbols-outlined text-white text-sm">check</span>}
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-900 dark:text-white leading-tight mb-1">{suggestion.title}</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-snug">{suggestion.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
                
                <button onClick={() => { setSuggestions([]); setPrompt(''); }} className="text-gray-500 text-sm text-center py-2">Cancelar e voltar</button>
            </div>
        )}

        {error && (
             <div className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl text-center">
                 {error}
                 <button onClick={() => setError('')} className="block w-full mt-2 font-bold hover:underline">Tentar novamente</button>
             </div>
        )}

      </main>

      {!suggestions.length && !loading && (
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-background-light via-background-light to-transparent dark:from-background-dark dark:via-background-dark dark:to-transparent pb-8 pt-12 px-4 z-40 pointer-events-none">
            <button 
                onClick={handleGenerate}
                disabled={!prompt.trim()}
                className="w-full bg-primary hover:bg-blue-600 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 pointer-events-auto"
            >
                <span className="material-symbols-outlined">auto_awesome</span>
                Gerar Sugestões
            </button>
        </div>
      )}

      {suggestions.length > 0 && (
         <div className="fixed bottom-0 left-0 right-0 bg-background-light dark:bg-background-dark border-t border-gray-200 dark:border-gray-800 pb-8 pt-4 px-4 z-40 shadow-xl">
             <div className="flex justify-between items-center mb-2">
                 <span className="text-sm font-medium text-gray-500">{selectedIndices.size} itens selecionados</span>
             </div>
            <button 
                onClick={handleCreateSelected}
                disabled={selectedIndices.size === 0}
                className="w-full bg-primary hover:bg-blue-600 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2"
            >
                <span className="material-symbols-outlined">playlist_add_check</span>
                Criar Tarefa com Itens
            </button>
        </div>
      )}
    </div>
  );
};

export default AiAssistant;