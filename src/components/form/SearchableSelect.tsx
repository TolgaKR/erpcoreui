import React, { useState, useRef, useEffect } from 'react';

interface Option {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  helperText?: string;
  disabled?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Seçiniz',
  className = '',
  helperText,
  disabled = false
}) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<number>(-1);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
        setHighlighted(-1);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = search.length > 0
    ? options.filter(opt => opt.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  const selectedOption = options.find(opt => opt.value === value);
  const selectedLabel = selectedOption?.label || '';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlighted(0);
      } else {
        setHighlighted(h => Math.min(h + 1, filtered.length - 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open) {
        setHighlighted(h => Math.max(h - 1, 0));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && highlighted >= 0 && filtered[highlighted]) {
        onChange(filtered[highlighted].value);
        setOpen(false);
        setSearch('');
        setHighlighted(-1);
      } else if (!open) {
        setOpen(true);
        setHighlighted(0);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setHighlighted(-1);
      setSearch('');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const newSearch = e.target.value;
    setSearch(newSearch);
    if (!open) setOpen(true);
    setHighlighted(0);
  };

  const handleToggle = () => {
    if (disabled) return;
    setOpen(prev => {
      if (!prev) {
        setHighlighted(0);
        setTimeout(() => inputRef.current?.focus(), 0);
      } else {
        setSearch('');
        setHighlighted(-1);
      }
      return !prev;
    });
  };

  const handleOptionSelect = (option: Option) => {
    if (disabled) return;
    onChange(option.value);
    setOpen(false);
    setSearch('');
    setHighlighted(-1);
  };

  return (
    <div className={`relative w-full ${className}`} ref={ref}>
      <div
        className={`flex items-center border rounded-lg px-3 py-2 bg-white dark:bg-gray-800 transition-all duration-150 ${
          disabled 
            ? 'cursor-not-allowed opacity-60' 
            : 'cursor-pointer hover:border-gray-400 dark:hover:border-gray-600'
        } ${
          open 
            ? 'ring-2 ring-slate-500 border-slate-400 dark:border-slate-500' 
            : 'border-gray-300 dark:border-gray-700'
        }`}
        onClick={handleToggle}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle();
          }
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className={`flex-1 bg-transparent outline-none text-sm transition-colors ${
            disabled 
              ? 'cursor-not-allowed' 
              : ''
          } ${
            !value && !open 
              ? 'text-gray-400 dark:text-gray-500' 
              : 'text-gray-900 dark:text-gray-100'
          } placeholder-gray-400 dark:placeholder-gray-500`}
          placeholder={selectedLabel || placeholder}
          value={open ? search : selectedLabel}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          readOnly={!open}
          aria-autocomplete="list"
          aria-expanded={open}
        />
        <svg 
          className={`w-4 h-4 ml-2 text-gray-400 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
      
      {helperText && (
        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 ml-1">{helperText}</div>
      )}
      
      {open && !disabled && (
        <div 
          className="absolute z-[9999] mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-60 overflow-auto"
          style={{ 
            animation: 'fadeIn 0.15s ease-out',
            transformOrigin: 'top'
          }}
        >
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">
              {search ? 'Sonuç bulunamadı' : 'Seçenek yok'}
            </div>
          ) : (
            <>
              {filtered.map((opt, i) => (
                <div
                  key={`${opt.value}-${i}`}
                  className={`px-4 py-2 text-sm cursor-pointer transition-colors duration-100 ${
                    highlighted === i 
                      ? 'bg-slate-100 dark:bg-gray-700 text-slate-900 dark:text-white' 
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  } ${
                    opt.value === value 
                      ? 'font-semibold bg-slate-50 dark:bg-gray-750' 
                      : ''
                  } ${
                    i === 0 ? 'rounded-t-lg' : ''
                  } ${
                    i === filtered.length - 1 ? 'rounded-b-lg' : ''
                  }`}
                  onMouseEnter={() => setHighlighted(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleOptionSelect(opt);
                  }}
                >
                  {opt.label}
                </div>
              ))}
              {search.length === 0 && options.length > 10 && (
                <div className="px-4 py-2 text-xs text-gray-400 text-center border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  {filtered.length} / {options.length} seçenek gösteriliyor
                </div>
              )}
            </>
          )}
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default SearchableSelect;
