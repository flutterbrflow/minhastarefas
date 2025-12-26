import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { MOCK_USER } from '../types';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    // Check initial document state
    if (document.documentElement.classList.contains('dark')) {
      setDarkMode(true);
    } else {
      setDarkMode(false);
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark pb-24">
      <header className="sticky top-0 z-50 flex items-center justify-between bg-surface-light/95 dark:bg-background-dark/95 backdrop-blur px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <button onClick={() => navigate(-1)} className="flex items-center justify-center p-2 -ml-2 rounded-full text-slate-600 dark:text-white hover:bg-slate-100 dark:hover:bg-surface-dark transition-colors">
            <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold leading-tight tracking-tight flex-1 text-center pr-8 text-gray-900 dark:text-white">Configurações</h1>
      </header>

      <main className="flex-1 px-4 py-6 flex flex-col gap-6">
        {/* Profile */}
        <section className="flex flex-col items-center">
            <div className="relative mb-4 group cursor-pointer">
                <div className="h-24 w-24 rounded-full bg-cover bg-center border-4 border-surface-light dark:border-surface-dark shadow-lg" style={{ backgroundImage: `url("${MOCK_USER.avatar}")` }}></div>
                <div className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-1.5 border-2 border-background-light dark:border-background-dark flex items-center justify-center">
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                </div>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{MOCK_USER.name}</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{MOCK_USER.email}</p>
            <button className="mt-4 px-6 py-2 bg-surface-light dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-full text-sm font-semibold text-primary shadow-sm hover:bg-slate-50 dark:hover:bg-[#222c36] transition-colors">
                Gerenciar Conta
            </button>
        </section>

        {/* Preferences */}
        <section>
            <div className="px-2 pb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Preferências</h3>
            </div>
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700 divide-y divide-gray-200 dark:divide-gray-700">
                <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#222c36] transition-colors group">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
                            <span className="material-symbols-outlined text-[20px]">notifications</span>
                        </div>
                        <span className="text-sm font-medium text-slate-900 dark:text-white">Notificações</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" defaultChecked className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                </div>
                
                <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#222c36] transition-colors" onClick={toggleDarkMode}>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                            <span className="material-symbols-outlined text-[20px]">dark_mode</span>
                        </div>
                        <span className="text-sm font-medium text-slate-900 dark:text-white">Tema Escuro</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer pointer-events-none">
                        <input type="checkbox" checked={darkMode} readOnly className="sr-only peer" />
                         <div className="w-11 h-6 bg-slate-200 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                </div>

                <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#222c36] transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                            <span className="material-symbols-outlined text-[20px]">volume_up</span>
                        </div>
                        <span className="text-sm font-medium text-slate-900 dark:text-white">Sons do App</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                    </label>
                </div>
            </div>
        </section>

        {/* Support */}
        <section>
            <div className="px-2 pb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Suporte</h3>
            </div>
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700 divide-y divide-gray-200 dark:divide-gray-700">
                <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#222c36] transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                            <span className="material-symbols-outlined text-[20px]">help</span>
                        </div>
                        <span className="text-sm font-medium text-slate-900 dark:text-white">Ajuda e FAQ</span>
                    </div>
                    <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-lg">chevron_right</span>
                </div>
                <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#222c36] transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400">
                            <span className="material-symbols-outlined text-[20px]">info</span>
                        </div>
                        <span className="text-sm font-medium text-slate-900 dark:text-white">Sobre o Aplicativo</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">v1.0.2</span>
                        <span className="material-symbols-outlined text-lg">chevron_right</span>
                    </div>
                </div>
            </div>
        </section>

        <button onClick={() => navigate('/')} className="mt-4 flex items-center justify-center w-full p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-semibold hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
            <span className="material-symbols-outlined mr-2">logout</span>
            Sair da conta
        </button>
      </main>
      <BottomNav />
    </div>
  );
};

export default Settings;
