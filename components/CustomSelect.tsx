import React, { useState, useRef, useEffect } from 'react';

export interface SelectOption {
  value: string;
  label: string;
  icon?: string;
  colorClass?: string;
}

interface CustomSelectProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: any) => void;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ label, value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={`flex flex-col gap-2 relative ${isOpen ? 'z-50' : ''}`} ref={containerRef}>
      <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
        {label}
      </label>
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-surface-light dark:bg-surface-dark rounded-xl border-none text-base font-medium text-gray-900 dark:text-white px-4 py-3.5 flex items-center justify-between transition-all shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-primary/50 ${isOpen ? 'ring-primary dark:ring-primary' : ''}`}
      >
        <div className="flex items-center gap-3">
          {selectedOption.icon && (
            <span className={`material-symbols-outlined text-[20px] ${selectedOption.colorClass || 'text-gray-500'}`}>
              {selectedOption.icon}
            </span>
          )}
          <span className="capitalize">{selectedOption.label}</span>
        </div>
        <span className={`material-symbols-outlined text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface-light dark:bg-surface-dark rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-[60] animate-in fade-in zoom-in-95 duration-100">
          <ul className="py-1 max-h-60 overflow-auto scrollbar-thin">
            {options.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors ${option.value === value ? 'bg-primary/5 dark:bg-primary/10' : ''}`}
                >
                  {option.icon && (
                    <span className={`material-symbols-outlined text-[20px] ${option.colorClass || 'text-gray-500'}`}>
                      {option.icon}
                    </span>
                  )}
                  <span className={`flex-1 capitalize ${option.value === value ? 'font-semibold text-primary' : 'text-gray-700 dark:text-gray-200'}`}>
                    {option.label}
                  </span>
                  {option.value === value && (
                    <span className="material-symbols-outlined text-primary text-[20px]">check</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CustomSelect;