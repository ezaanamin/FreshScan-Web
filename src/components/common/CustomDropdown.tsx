import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Search, X } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  badge?: string | number;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
}

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select option...',
  className = '',
  searchable,
  searchPlaceholder = 'Search options...',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((opt) => opt.value === value || opt.label === value || (value && value.startsWith(opt.value)));

  const isSearchEnabled = searchable ?? options.length > 8;

  const filteredOptions = isSearchEnabled && searchQuery.trim()
    ? options.filter((opt) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.value.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;

  useEffect(() => {
    if (isOpen && isSearchEnabled) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isOpen, isSearchEnabled]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-panel-light border text-xs rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-all duration-150 ${
          isOpen
            ? 'border-primary ring-1 ring-primary/30 text-white shadow-sm shadow-primary/20'
            : 'border-border text-white hover:border-border-light hover:bg-panel-light/90'
        }`}
      >
        <span className="truncate font-medium">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-muted transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-primary' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu Popover */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-panel border border-border rounded-xl shadow-2xl shadow-black/80 z-50 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100 min-w-[200px]">
          {isSearchEnabled && (
            <div className="p-2 border-b border-border/70 sticky top-0 bg-panel z-10">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full bg-panel-light border border-border text-white text-xs rounded-lg pl-8 pr-7 py-1.5 focus:outline-none focus:border-primary placeholder:text-text-muted/60"
                  onClick={(e) => e.stopPropagation()}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-xs flex items-center justify-between text-left transition-colors ${
                      isSelected
                        ? 'bg-primary/15 text-primary font-semibold'
                        : 'text-text-secondary hover:bg-panel-light hover:text-white'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {option.badge !== undefined && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-panel border border-border text-text-muted">
                          {option.badge}
                        </span>
                      )}
                      {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="px-3.5 py-4 text-center text-xs text-text-muted">
                No matching options found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
