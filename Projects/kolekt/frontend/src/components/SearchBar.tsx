import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  initialValue?: string;
  placeholder?: string;
  onSubmitSearch?: (query: string) => void;
  className?: string;
  size?: 'sm' | 'md';
}

export function SearchBar({
  initialValue = '',
  placeholder = 'Search clubs, jerseys, brands...',
  onSubmitSearch,
  className = '',
  size = 'sm',
}: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (onSubmitSearch) {
      onSubmitSearch(trimmed);
      return;
    }
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <form onSubmit={handleSubmit} role="search" className={`relative ${className}`}>
      <Search
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#737373] ${
          size === 'md' ? 'left-3.5 h-4 w-4' : 'left-3 h-3.5 w-3.5'
        }`}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search catalog"
        className={`w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] text-[#171717] placeholder-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none ${
          size === 'md' ? 'py-2.5 pl-10 pr-9 text-sm' : 'py-1.5 pl-8.5 pr-7 text-xs sm:text-sm'
        }`}
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#171717]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </form>
  );
}

