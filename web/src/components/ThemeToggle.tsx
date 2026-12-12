import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className={`relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all cursor-pointer select-none text-xs font-mono font-medium ${
        theme === 'dark'
          ? 'bg-[#141C18] border-[#E3F2EC]/15 text-[#E3F2EC] hover:border-[#3DDC97]/50 hover:bg-[#1B2621]'
          : 'bg-white border-slate-300 text-[#0F2018] shadow-sm hover:bg-emerald-50 hover:border-emerald-400'
      } ${className}`}
      title={`Toggle Light/Dark Mode (Current: ${theme.toUpperCase()})`}
    >
      {theme === 'dark' ? (
        <>
          <Sun className="w-3.5 h-3.5 text-[#3DDC97] transition-transform hover:rotate-45" />
          <span className="hidden sm:inline text-[11px] text-[#E3F2EC]">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-[#18A86B] transition-transform hover:-rotate-12" />
          <span className="hidden sm:inline text-[11px] text-[#0F2018] font-semibold">Dark</span>
        </>
      )}
    </button>
  );
};
