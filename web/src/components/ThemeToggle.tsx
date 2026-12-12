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
          ? 'bg-[#16241E] border-[#EAE6D8]/15 text-[#EAE6D8] hover:border-[#D4AF5A]/55 hover:bg-[#1E3028]'
          : 'bg-white border-stone-300 text-[#12211B] shadow-sm hover:bg-[#EFECE0] hover:border-[#9A7422]/60'
      } ${className}`}
      title={`Toggle Light/Dark Mode (Current: ${theme.toUpperCase()})`}
    >
      {theme === 'dark' ? (
        <>
          <Sun className="w-3.5 h-3.5 text-[#D4AF5A] transition-transform hover:rotate-45" />
          <span className="hidden sm:inline text-[11px] text-[#EAE6D8]">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-[#9A7422] transition-transform hover:-rotate-12" />
          <span className="hidden sm:inline text-[11px] text-[#12211B] font-semibold">Dark</span>
        </>
      )}
    </button>
  );
};
