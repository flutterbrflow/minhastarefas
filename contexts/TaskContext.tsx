import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Task, Status, Priority } from '../types';

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  getTaskById: (id: string) => Task | undefined;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

// Helper to create specific dates easily
const createDate = (dateStr: string, hour: number, minute: number) => {
    const d = new Date(dateStr);
    d.setHours(hour, minute, 0, 0);
    return d;
};

const INITIAL_TASKS: Task[] = [
  // --- Existing Sample Tasks (Relative to 'Today' for demo purposes) ---
  {
    id: '1',
    title: 'Enviar relatório financeiro',
    description: 'Consolidar os dados de outubro e enviar para a diretoria.',
    priority: 'high',
    status: 'pending',
    dueDate: new Date(new Date().setDate(new Date().getDate() - 1)), // Yesterday
    category: 'Trabalho',
    subtasks: [
        { id: 's1', title: 'Baixar extratos', completed: true },
        { id: 's2', title: 'Criar planilha', completed: false },
        { id: 's3', title: 'Escrever email', completed: false }
    ]
  },
  {
    id: '2',
    title: 'Comprar ração do cachorro',
    description: 'Marca Premium, pacote de 15kg.',
    priority: 'medium',
    status: 'pending',
    dueDate: new Date(), // Today
    category: 'Pessoal',
    subtasks: []
  },
  {
    id: '3',
    title: 'Estudar React Native',
    description: 'Focar em Animações e Reanimated 2.',
    priority: 'low',
    status: 'pending',
    dueDate: new Date(), // Today
    category: 'Estudos',
    subtasks: [
        { id: 's4', title: 'Ler documentação', completed: false }
    ]
  },
  {
    id: '4',
    title: 'Agendar dentista',
    description: 'Checkup semestral.',
    priority: 'high',
    status: 'pending',
    dueDate: new Date(new Date().setDate(new Date().getDate() + 1)), // Tomorrow
    category: 'Saúde',
    subtasks: []
  },

  // --- Requested Mock Data: Dec 26, 2025 to Jan 01, 2026 ---

  // 26 Dec 2025 (Friday)
  {
    id: 'dec26-1',
    title: 'Revisão de Metas 2025',
    description: 'Analisar o que foi cumprido durante o ano.',
    priority: 'high',
    status: 'completed',
    dueDate: createDate('2025-12-26', 9, 30), // Manhã
    category: 'Trabalho',
    subtasks: [
        { id: 's26-1', title: 'Coletar KPIs', completed: true },
        { id: 's26-2', title: 'Montar apresentação', completed: true }
    ]
  },
  {
    id: 'dec26-2',
    title: 'Almoço com a equipe',
    description: 'Confraternização de fim de ano no restaurante italiano.',
    priority: 'medium',
    status: 'completed',
    dueDate: createDate('2025-12-26', 12, 30), // Tarde
    category: 'Pessoal',
    subtasks: []
  },
  {
    id: 'dec26-3',
    title: 'Trocar óleo do carro',
    description: 'Antes da viagem de ano novo.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2025-12-26', 15, 0), // Tarde
    category: 'Casa',
    subtasks: []
  },
  {
    id: 'dec26-4',
    title: 'Ler livro pendente',
    description: 'Terminar "O Senhor dos Anéis".',
    priority: 'low',
    status: 'in-progress',
    dueDate: createDate('2025-12-26', 20, 0), // Noite
    category: 'Pessoal',
    subtasks: []
  },

  // 27 Dec 2025 (Saturday)
  {
    id: 'dec27-1',
    title: 'Treino Funcional',
    description: 'Focar em cardio para queimar a ceia.',
    priority: 'medium',
    status: 'pending',
    dueDate: createDate('2025-12-27', 8, 0), // Manhã
    category: 'Saúde',
    subtasks: []
  },
  {
    id: 'dec27-2',
    title: 'Faxina Geral',
    description: 'Limpar a casa para receber visitas.',
    priority: 'low',
    status: 'pending',
    dueDate: createDate('2025-12-27', 10, 0), // Manhã
    category: 'Casa',
    subtasks: [
        { id: 's27-1', title: 'Limpar janelas', completed: false },
        { id: 's27-2', title: 'Aspirar sofá', completed: false }
    ]
  },
  {
    id: 'dec27-3',
    title: 'Curso de Fotografia',
    description: 'Aula prática de iluminação.',
    priority: 'medium',
    status: 'pending',
    dueDate: createDate('2025-12-27', 14, 0), // Tarde
    category: 'Estudos',
    subtasks: []
  },
  {
    id: 'dec27-4',
    title: 'Cinema com amigos',
    description: 'Ver o lançamento da Marvel.',
    priority: 'low',
    status: 'pending',
    dueDate: createDate('2025-12-27', 19, 30), // Noite
    category: 'Pessoal',
    subtasks: []
  },

  // 28 Dec 2025 (Sunday)
  {
    id: 'dec28-1',
    title: 'Feira Semanal',
    description: 'Comprar frutas e verduras frescas.',
    priority: 'medium',
    status: 'completed',
    dueDate: createDate('2025-12-28', 8, 30), // Manhã
    category: 'Casa',
    subtasks: []
  },
  {
    id: 'dec28-2',
    title: 'Planejar cardápio do Réveillon',
    description: 'Listar ingredientes e pratos.',
    priority: 'high',
    status: 'in-progress',
    dueDate: createDate('2025-12-28', 11, 0), // Manhã
    category: 'Casa',
    subtasks: [
        { id: 's28-1', title: 'Escolher prato principal', completed: true },
        { id: 's28-2', title: 'Definir sobremesas', completed: false }
    ]
  },
  {
    id: 'dec28-3',
    title: 'Descanso e Meditação',
    description: 'Tirar a tarde off.',
    priority: 'low',
    status: 'pending',
    dueDate: createDate('2025-12-28', 16, 0), // Tarde
    category: 'Saúde',
    subtasks: []
  },

  // 29 Dec 2025 (Monday)
  {
    id: 'dec29-1',
    title: 'Reunião de Encerramento',
    description: 'Call com time internacional.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2025-12-29', 10, 0), // Manhã
    category: 'Trabalho',
    subtasks: []
  },
  {
    id: 'dec29-2',
    title: 'Pagar contas do mês',
    description: 'Luz, Internet e Condomínio.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2025-12-29', 14, 0), // Tarde
    category: 'Finanças',
    subtasks: [
        { id: 's29-1', title: 'Verificar saldo', completed: false }
    ]
  },
  {
    id: 'dec29-3',
    title: 'Jantar Romântico',
    description: 'Reservar mesa no bistrô.',
    priority: 'medium',
    status: 'pending',
    dueDate: createDate('2025-12-29', 20, 0), // Noite
    category: 'Pessoal',
    subtasks: []
  },

  // 30 Dec 2025 (Tuesday)
  {
    id: 'dec30-1',
    title: 'Comprar fogos (ou não)',
    description: 'Decidir se vamos soltar fogos silenciosos.',
    priority: 'low',
    status: 'pending',
    dueDate: createDate('2025-12-30', 9, 0), // Manhã
    category: 'Geral',
    subtasks: []
  },
  {
    id: 'dec30-2',
    title: 'Preparar malas',
    description: 'Viagem para a casa de praia.',
    priority: 'high',
    status: 'in-progress',
    dueDate: createDate('2025-12-30', 16, 0), // Tarde
    category: 'Pessoal',
    subtasks: [
        { id: 's30-1', title: 'Separar roupas', completed: true },
        { id: 's30-2', title: 'Kit higiene', completed: false }
    ]
  },
  {
    id: 'dec30-3',
    title: 'Revisar investimentos',
    description: 'Balanceamento de carteira anual.',
    priority: 'medium',
    status: 'pending',
    dueDate: createDate('2025-12-30', 18, 0), // Noite
    category: 'Finanças',
    subtasks: []
  },

  // 31 Dec 2025 (Wednesday)
  {
    id: 'dec31-1',
    title: 'Buscar encomenda',
    description: 'Roupa branca na lavanderia.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2025-12-31', 9, 0), // Manhã
    category: 'Casa',
    subtasks: []
  },
  {
    id: 'dec31-2',
    title: 'Preparar Ceia',
    description: 'Começar a assar o pernil.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2025-12-31', 14, 0), // Tarde
    category: 'Casa',
    subtasks: []
  },
  {
    id: 'dec31-3',
    title: 'FESTA DE ANO NOVO!',
    description: 'Celebrar com a família e amigos.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2025-12-31', 22, 0), // Noite
    category: 'Pessoal',
    subtasks: []
  },

  // 01 Jan 2026 (Thursday)
  {
    id: 'jan01-1',
    title: 'Dormir até tarde',
    description: 'Recuperar as energias.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2026-01-01', 11, 0), // Manhã
    category: 'Saúde',
    subtasks: []
  },
  {
    id: 'jan01-2',
    title: 'Almoço das sobras',
    description: 'O melhor almoço do ano.',
    priority: 'medium',
    status: 'pending',
    dueDate: createDate('2026-01-01', 13, 0), // Tarde
    category: 'Casa',
    subtasks: []
  },
  {
    id: 'jan01-3',
    title: 'Escrever resoluções 2026',
    description: 'Definir objetivos para o novo ano.',
    priority: 'high',
    status: 'pending',
    dueDate: createDate('2026-01-01', 17, 0), // Tarde
    category: 'Criativo',
    subtasks: [
        { id: 's01-1', title: 'Metas financeiras', completed: false },
        { id: 's01-2', title: 'Metas de saúde', completed: false }
    ]
  },
   {
    id: 'jan01-4',
    title: 'Maratona de Série',
    description: 'Assistir nova temporada.',
    priority: 'low',
    status: 'pending',
    dueDate: createDate('2026-01-01', 20, 0), // Noite
    category: 'Pessoal',
    subtasks: []
  }
];

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        // Need to restore Date objects
        return JSON.parse(saved).map((t: any) => ({
            ...t,
            dueDate: new Date(t.dueDate),
            subtasks: t.subtasks || [] // Ensure subtasks exist for legacy data
        }));
    }
    return INITIAL_TASKS;
  });

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (newTask: Omit<Task, 'id'>) => {
    const task: Task = {
      ...newTask,
      id: Math.random().toString(36).substr(2, 9),
      subtasks: newTask.subtasks || []
    };
    setTasks(prev => [task, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        return {
          ...t,
          status: t.status === 'completed' ? 'pending' : 'completed'
        };
      }
      return t;
    }));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
      setTasks(prev => prev.map(t => {
          if (t.id === taskId) {
              return {
                  ...t,
                  subtasks: t.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s)
              };
          }
          return t;
      }));
  };

  const getTaskById = (id: string) => tasks.find(t => t.id === id);

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask, toggleTaskStatus, toggleSubtask, getTaskById }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used within a TaskProvider');
  return context;
};