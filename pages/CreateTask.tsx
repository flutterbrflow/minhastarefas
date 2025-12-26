import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTasks } from '../contexts/TaskContext';
import { Priority, Status, Subtask, Task, CATEGORIES_CONFIG } from '../types';
import CustomSelect, { SelectOption } from '../components/CustomSelect';

const DURATIONS = [15, 30, 45, 60, 90, 120];

// --- COMPONENTES OTIMIZADOS ---

interface TimeSlot {
    value: string;
    label: string;
}

// Item Individual (Memoizado para não re-renderizar à toa)
const TimeWheelItem = React.memo(({ label, isSelected, onClick, itemRef }: { label: string, isSelected: boolean, onClick: () => void, itemRef?: React.Ref<HTMLDivElement> }) => {
    return (
        <div 
            ref={itemRef}
            onClick={onClick}
            data-value={label} // Utilizado para debugging se necessário
            className="snap-center h-14 flex items-center justify-center cursor-pointer relative shrink-0 transition-transform duration-150"
        >
            <span className={`transition-all duration-200 px-4 truncate ${
                isSelected 
                ? 'text-xl font-bold text-primary scale-110 opacity-100' // Azul Escuro e Maior
                : 'text-base font-medium text-gray-400 dark:text-gray-500 scale-100 opacity-50' // Cinza e Menor
            }`}>
                {label}
            </span>
        </div>
    );
}, (prev, next) => prev.isSelected === next.isSelected && prev.label === next.label);

// Componente TimePicker Isolado (O Segredo da Performance)
const TimePicker = React.memo(({ 
    value, 
    onChange, 
    slots 
}: { 
    value: string, 
    onChange: (val: string) => void, 
    slots: TimeSlot[] 
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const itemsRef = useRef<Map<string, HTMLDivElement>>(new Map());
    const isClickScrolling = useRef(false);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (isClickScrolling.current) return;

                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const newValue = entry.target.getAttribute('data-time-value');
                        if (newValue && newValue !== value) {
                            onChange(newValue);
                        }
                    }
                });
            },
            {
                root: container,
                rootMargin: "-84px 0px -84px 0px", 
                threshold: 0.5
            }
        );

        slots.forEach(slot => {
            const el = itemsRef.current.get(slot.value);
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, [slots, onChange, value]);

    useEffect(() => {
        const el = itemsRef.current.get(value);
        if (el && containerRef.current) {
            const index = slots.findIndex(s => s.value === value);
            if (index !== -1) {
                containerRef.current.scrollTop = index * 56;
            }
        }
    }, [slots.length]);

    const handleItemClick = (slotValue: string, index: number) => {
        isClickScrolling.current = true;
        onChange(slotValue);
        
        if (containerRef.current) {
            containerRef.current.scrollTo({
                top: index * 56,
                behavior: 'smooth'
            });
            
            setTimeout(() => {
                isClickScrolling.current = false;
            }, 500);
        }
    };

    return (
        <div className="relative h-56 w-full border-b border-gray-100 dark:border-gray-800 select-none bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden">
             <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-surface-light via-surface-light/95 to-transparent dark:from-surface-dark dark:via-surface-dark/95 z-20 pointer-events-none"></div>
             <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-surface-light via-surface-light/95 to-transparent dark:from-surface-dark dark:via-surface-dark/95 z-20 pointer-events-none"></div>
             
             <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-14 z-10 pointer-events-none border-y border-primary/20 bg-primary/5"></div>

             <div 
                 ref={containerRef}
                 className="h-full overflow-y-auto snap-y snap-mandatory scrollbar-hide no-scrollbar relative z-0 py-[84px] active:cursor-grab" 
                 style={{ scrollBehavior: 'auto' }}
             >
                 {slots.map((slot, idx) => (
                     <div
                        key={slot.value}
                        ref={(el) => { if (el) itemsRef.current.set(slot.value, el); }}
                        data-time-value={slot.value}
                        className="snap-center"
                     >
                        <TimeWheelItem 
                            label={slot.label}
                            isSelected={value === slot.value}
                            onClick={() => handleItemClick(slot.value, idx)}
                        />
                     </div>
                 ))}
             </div>
        </div>
    );
});


const CreateTask: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addTask, updateTask } = useTasks();

  // Determine if we are editing or creating
  const locationState = location.state as { 
      initialTitle?: string; 
      initialDescription?: string; 
      initialSubtasks?: any[];
      taskToEdit?: Task;
  } | undefined;

  const isEditing = !!locationState?.taskToEdit;
  const taskToEdit = locationState?.taskToEdit;

  // Initial Values Logic
  const getInitialDate = () => {
      if (taskToEdit) return new Date(taskToEdit.dueDate);
      return new Date();
  };
  
  const getInitialStartTime = () => {
      if (taskToEdit) {
          const d = new Date(taskToEdit.dueDate);
          const h = d.getHours().toString().padStart(2, '0');
          const m = (Math.floor(d.getMinutes() / 15) * 15).toString().padStart(2, '0');
          return `${h}:${m}`;
      }
      const now = new Date();
      now.setHours(now.getHours() + 1);
      return `${now.getHours().toString().padStart(2, '0')}:00`;
  };

  const [title, setTitle] = useState(taskToEdit?.title || locationState?.initialTitle || '');
  const [description, setDescription] = useState(taskToEdit?.description || locationState?.initialDescription || '');
  const [priority, setPriority] = useState<Priority>(taskToEdit?.priority || 'medium');
  const [status, setStatus] = useState<Status>(taskToEdit?.status || 'pending');
  const [category, setCategory] = useState(taskToEdit?.category || 'Geral');
  
  // Time & Duration State
  const [duration, setDuration] = useState(30); 
  const [startTime, setStartTime] = useState(getInitialStartTime());

  // Generate Time Slots - Memoized
  const timeSlots = useMemo(() => {
      const slots = [];
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 60; j += 15) {
          const startHour = i.toString().padStart(2, '0');
          const startMin = j.toString().padStart(2, '0');
          
          const startDate = new Date();
          startDate.setHours(i, j);
          const endDate = new Date(startDate.getTime() + duration * 60000);
          
          const endHour = endDate.getHours().toString().padStart(2, '0');
          const endMin = endDate.getMinutes().toString().padStart(2, '0');

          slots.push({
              value: `${startHour}:${startMin}`,
              label: `${startHour}:${startMin} - ${endHour}:${endMin}`
          });
        }
      }
      return slots;
  }, [duration]);

  const handleTimeChange = useCallback((val: string) => {
      setStartTime(val);
  }, []);

  const [subtasks, setSubtasks] = useState<Subtask[]>(
      taskToEdit?.subtasks 
        ? taskToEdit.subtasks 
        : (locationState?.initialSubtasks?.map((s, idx) => ({ id: `new-${idx}`, title: s.title, completed: false })) || [])
  );
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const initialDateObj = getInitialDate();
  const [selectedDate, setSelectedDate] = useState(initialDateObj);
  const [currentMonth, setCurrentMonth] = useState(initialDateObj);

  const handleSave = () => {
    if (!title.trim()) return;

    const [hours, minutes] = startTime.split(':').map(Number);
    const finalDueDate = new Date(selectedDate);
    finalDueDate.setHours(hours, minutes);

    const taskData: any = {
        title,
        description,
        priority,
        status,
        dueDate: finalDueDate,
        category,
        subtasks
    };

    if (isEditing && taskToEdit) {
        updateTask(taskToEdit.id, taskData);
        navigate(-1); 
    } else {
        addTask(taskData);
        navigate('/home');
    }
  };

  const handleAddSubtask = () => {
      if (!newSubtaskTitle.trim()) return;
      setSubtasks([...subtasks, { id: Math.random().toString(36).substr(2, 9), title: newSubtaskTitle, completed: false }]);
      setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
      setSubtasks(subtasks.filter(s => s.id !== id));
  };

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

  const isSelectedDate = (day: number) => {
    return selectedDate.getDate() === day && 
           selectedDate.getMonth() === currentMonth.getMonth() && 
           selectedDate.getFullYear() === currentMonth.getFullYear();
  };

  const priorityOptions: SelectOption[] = [
    { value: 'low', label: 'Baixa', icon: 'low_priority', colorClass: 'text-green-500' },
    { value: 'medium', label: 'Média', icon: 'equal', colorClass: 'text-orange-500' },
    { value: 'high', label: 'Alta', icon: 'priority_high', colorClass: 'text-red-500' },
  ];

  const statusOptions: SelectOption[] = [
    { value: 'pending', label: 'Pendente', icon: 'pending', colorClass: 'text-gray-500' },
    { value: 'in-progress', label: 'Em andamento', icon: 'schedule', colorClass: 'text-blue-500' },
    { value: 'completed', label: 'Concluída', icon: 'check_circle', colorClass: 'text-green-600' },
  ];

  return (
    <div className="bg-background-light dark:bg-background-dark text-[#111418] dark:text-white font-display antialiased min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => navigate(-1)} className="text-primary text-base font-medium active:opacity-70 transition-opacity">
                Cancelar
            </button>
            <h1 className="text-base font-bold leading-tight tracking-tight text-center flex-1 text-gray-900 dark:text-white">
                {isEditing ? 'Editar Tarefa' : 'Nova Tarefa'}
            </h1>
            <button onClick={handleSave} className="text-primary text-base font-bold active:opacity-70 transition-opacity">
                Salvar
            </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col gap-6 px-4 pt-6 pb-32">
        {/* Title & Desc */}
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
                    Título
                </label>
                <input 
                    autoFocus={!isEditing} 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-surface-light dark:bg-surface-dark rounded-xl border-none text-lg font-medium tracking-tight placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary/50 px-4 py-3 text-gray-900 dark:text-white transition-all shadow-sm ring-1 ring-gray-200 dark:ring-gray-700" 
                    placeholder="O que precisa ser feito?" 
                    type="text" 
                />
            </div>
            
            <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
                    Descrição
                </label>
                <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-surface-light dark:bg-surface-dark rounded-xl border-none text-lg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 font-medium focus:ring-2 focus:ring-primary/50 min-h-[80px] p-4 resize-none transition-all shadow-sm ring-1 ring-gray-200 dark:ring-gray-700" 
                    placeholder="Adicione detalhes..."
                ></textarea>
            </div>
        </div>

        {/* Categories (NEW GRID LAYOUT) */}
        <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
                Categoria
            </label>
            <div className="grid grid-cols-4 gap-3">
                {Object.values(CATEGORIES_CONFIG).map((catConfig) => (
                    <button
                        key={catConfig.name}
                        onClick={() => setCategory(catConfig.name)}
                        className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all border ${
                            category === catConfig.name 
                            ? `${catConfig.bg} border-primary ring-1 ring-primary/50`
                            : 'bg-surface-light dark:bg-surface-dark border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                    >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${category === catConfig.name ? 'bg-white/50' : catConfig.bg}`}>
                            <span className={`material-symbols-outlined text-[24px] ${catConfig.color}`}>
                                {catConfig.icon}
                            </span>
                        </div>
                        <span className={`text-xs font-semibold truncate w-full text-center ${category === catConfig.name ? 'text-gray-900' : 'text-gray-500 dark:text-gray-400'}`}>
                            {catConfig.name}
                        </span>
                    </button>
                ))}
            </div>
        </div>

        {/* Subtasks */}
        <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
                Sub-tarefas
            </label>
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-4 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700">
                <div className="flex gap-2 mb-3">
                    <input 
                        type="text" 
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                        placeholder="Adicionar etapa..."
                        className="flex-1 bg-gray-50 dark:bg-black/20 border-none rounded-lg focus:ring-2 focus:ring-primary/50 text-sm"
                    />
                    <button onClick={handleAddSubtask} className="bg-primary/10 text-primary hover:bg-primary/20 rounded-lg p-2 transition-colors">
                        <span className="material-symbols-outlined">add</span>
                    </button>
                </div>
                {subtasks.length > 0 ? (
                    <ul className="flex flex-col gap-2">
                        {subtasks.map((st) => (
                            <li key={st.id} className="flex items-center justify-between group">
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-gray-400 text-[20px]">check_box_outline_blank</span>
                                    <span className="text-gray-900 dark:text-white text-sm">{st.title}</span>
                                </div>
                                <button onClick={() => handleRemoveSubtask(st.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                                    <span className="material-symbols-outlined text-[18px]">close</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-xs text-gray-400 text-center py-2">Nenhuma sub-tarefa adicionada.</p>
                )}
            </div>
        </div>

        {/* Calendar */}
        <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
                Data
            </label>
            <div className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl shadow-sm ring-1 ring-gray-200 dark:ring-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <button onClick={() => changeMonth(-1)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><span className="material-symbols-outlined">chevron_left</span></button>
                    <span className="font-bold text-gray-900 dark:text-white capitalize text-base">
                        {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={() => changeMonth(1)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><span className="material-symbols-outlined">chevron_right</span></button>
                </div>
                
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
                        <span key={d} className="text-xs font-bold text-gray-400 dark:text-gray-500">{d}</span>
                    ))}
                </div>
                
                <div className="grid grid-cols-7 gap-1">
                    {blanks.map(b => <div key={`blank-${b}`} className="aspect-square" />)}
                    {daysArray.map(day => {
                        const isSelected = isSelectedDate(day);
                        const isToday = new Date().getDate() === day && new Date().getMonth() === currentMonth.getMonth() && new Date().getFullYear() === currentMonth.getFullYear();
                        
                        return (
                            <button
                                key={day}
                                onClick={() => {
                                    const newDate = new Date(currentMonth);
                                    newDate.setDate(day);
                                    setSelectedDate(newDate);
                                }}
                                className={`
                                    aspect-square rounded-full flex items-center justify-center text-sm font-medium transition-all relative
                                    ${isSelected 
                                        ? 'bg-primary text-white shadow-md shadow-primary/20 scale-105 font-bold' 
                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }
                                    ${isToday && !isSelected ? 'text-primary font-bold bg-primary/10' : ''}
                                `}
                            >
                                {day}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* TIME WHEEL */}
        <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
                Horário e Duração
            </label>
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 overflow-hidden flex flex-col">
                <TimePicker 
                    value={startTime}
                    onChange={handleTimeChange}
                    slots={timeSlots}
                />
                <div className="p-4 bg-gray-50/50 dark:bg-black/20">
                    <div className="flex justify-between items-center mb-3 px-1">
                         <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Definir Duração</span>
                         <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md">{duration} min</span>
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                        {DURATIONS.map(d => (
                            <button
                                key={d}
                                onClick={() => setDuration(d)}
                                className={`h-10 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center ${
                                    duration === d 
                                    ? 'bg-primary text-white shadow-primary/30 ring-2 ring-primary ring-offset-1 ring-offset-white dark:ring-offset-surface-dark' 
                                    : 'bg-white dark:bg-surface-dark text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                                {d}m
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Priority & Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <CustomSelect 
                label="Prioridade" 
                value={priority} 
                options={priorityOptions} 
                onChange={(val) => setPriority(val as Priority)} 
            />
            
            <CustomSelect 
                label="Status" 
                value={status} 
                options={statusOptions} 
                onChange={(val) => setStatus(val as Status)} 
            />
        </div>

      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-background-light via-background-light to-transparent dark:from-background-dark dark:via-background-dark dark:to-transparent pb-8 pt-12 px-4 z-40 pointer-events-none">
        <button onClick={handleSave} className="w-full bg-primary hover:bg-blue-600 active:scale-[0.98] text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 pointer-events-auto">
            <span className="material-symbols-outlined">check</span>
            Salvar Tarefa
        </button>
      </div>
    </div>
  );
};

export default CreateTask;