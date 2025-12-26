
export type Priority = 'low' | 'medium' | 'high';
export type Status = 'pending' | 'in-progress' | 'completed';
export type FilterType = 'Hoje' | '7 dias' | 'Todas';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDate: Date; // In a real app, use ISO string, but Date object is easier for mock
  category: string;
  subtasks: Subtask[];
}

export interface AiSuggestion {
  title: string;
  description: string;
}

export interface User {
  name: string;
  email: string;
  avatar: string;
}

export interface CategoryConfigItem {
  name: string;
  icon: string;
  color: string;
  bg: string;
}

export const CATEGORIES_CONFIG: Record<string, CategoryConfigItem> = {
  'Geral': { name: 'Geral', icon: 'inbox', color: 'text-gray-600', bg: 'bg-gray-100' },
  'Trabalho': { name: 'Trabalho', icon: 'work', color: 'text-blue-600', bg: 'bg-blue-100' },
  'Pessoal': { name: 'Pessoal', icon: 'person', color: 'text-indigo-600', bg: 'bg-indigo-100' },
  'Estudos': { name: 'Estudos', icon: 'school', color: 'text-purple-600', bg: 'bg-purple-100' },
  'Saúde': { name: 'Saúde', icon: 'fitness_center', color: 'text-red-600', bg: 'bg-red-100' },
  'Casa': { name: 'Casa', icon: 'home', color: 'text-orange-600', bg: 'bg-orange-100' },
  'Finanças': { name: 'Finanças', icon: 'attach_money', color: 'text-green-600', bg: 'bg-green-100' },
  'Criativo': { name: 'Criativo', icon: 'palette', color: 'text-pink-600', bg: 'bg-pink-100' },
};

export const MOCK_USER: User = {
  name: "João Silva",
  email: "joao.silva@email.com",
  avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCqFV63K1at2kcL7vJxFXDKCe_HezafJU4ebF96YxWg5_6g-tchHTQBbOLt-uYZ3W3orbgr5w_EMz2uog7CwuFnVRM4rk1YiI_Mkt9tfWDWIrgxrpN0tDO9gFT35dkT8Fh0HwrGfWIynbGrMNaJG5xyRRu4vWk4tEt-s7sEb_y00T3-I7HQevnyPyKvpOq-TbylHmbM6au3V5lyqX1Cj1mUd0wvNnfEapOtIriauf64mMWJ050GkCu-2of4REyIi3HTD-0NSF3FISk"
};
