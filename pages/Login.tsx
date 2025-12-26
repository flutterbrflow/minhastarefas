import React from 'react';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/home');
  };

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark">
      {/* Header */}
      <div className="flex items-center px-4 py-4 justify-between sticky top-0 z-10 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-md">
        <button className="flex size-10 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-[#111418] dark:text-white">
          <span className="material-symbols-outlined text-[24px]">arrow_back</span>
        </button>
        <div className="flex-1"></div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 px-5 pt-4 pb-8 max-w-[480px] mx-auto w-full">
        {/* Headline */}
        <div className="flex flex-col items-center text-center pb-8">
          <div className="size-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 text-primary">
            <span className="material-symbols-outlined text-[32px]">check_circle</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight leading-tight mb-2 text-[#111418] dark:text-white">Bem-vindo de volta</h1>
          <p className="text-gray-500 dark:text-[#9dabb9] text-base font-normal leading-relaxed max-w-xs">
            Organize seu dia, gerencie tarefas e alcance seus objetivos com facilidade.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="flex flex-col gap-5 w-full">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium leading-normal ml-1 text-[#111418] dark:text-white" htmlFor="email">E-mail</label>
            <div className="relative flex items-center">
              <input 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-[#111418] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-300 dark:border-[#3b4754] bg-white dark:bg-[#1c2127] focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-[#9dabb9] px-[15px] text-base font-normal leading-normal transition-all" 
                id="email" 
                placeholder="seu@email.com" 
                type="email" 
                defaultValue="seu@email.com"
              />
              <span className="material-symbols-outlined absolute right-4 text-gray-400 dark:text-[#9dabb9] pointer-events-none">mail</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-sm font-medium leading-normal text-[#111418] dark:text-white" htmlFor="password">Senha</label>
              <a className="text-sm font-medium text-primary hover:text-primary/80 transition-colors" href="#">Esqueceu?</a>
            </div>
            <div className="relative flex w-full flex-1 items-stretch rounded-xl">
              <input 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-[#111418] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-300 dark:border-[#3b4754] bg-white dark:bg-[#1c2127] focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-[#9dabb9] px-[15px] pr-12 text-base font-normal leading-normal transition-all" 
                id="password" 
                placeholder="••••••••" 
                type="password" 
                defaultValue="123456"
              />
              <button className="absolute right-0 top-0 h-full px-4 text-gray-400 dark:text-[#9dabb9] hover:text-gray-600 dark:hover:text-white flex items-center justify-center transition-colors" type="button">
                <span className="material-symbols-outlined text-[24px]">visibility_off</span>
              </button>
            </div>
          </div>

          <div className="pt-4">
            <button type="submit" className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 px-5 bg-primary text-white text-base font-bold leading-normal tracking-[0.015em] w-full shadow-lg shadow-primary/25 hover:bg-primary/90 active:scale-[0.98] transition-all">
              <span className="truncate">Entrar</span>
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="mt-auto pt-10 text-center">
          <p className="text-base text-gray-500 dark:text-[#9dabb9]">
            Não tem uma conta? 
            <a className="font-semibold text-primary hover:text-primary/80 transition-colors ml-1" href="#">Cadastre-se</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
