import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  subLabel?: string;
  badge?: string;
}

interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  className?: string;
}

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; width: number } | null>(null);

  const selectedOption = options.find(opt => opt.value === value);

  const updatePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        !(document.getElementById('custom-dropdown-portal') && document.getElementById('custom-dropdown-portal')?.contains(e.target as Node))
      ) {
        setIsOpen(false);
      }
    };
    const handleScroll = () => {
      if (isOpen) updatePosition();
    };
    const handleResize = () => {
      if (isOpen) updatePosition();
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen) {
      updatePosition();
      const currentIndex = options.findIndex(opt => opt.value === value);
      setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    }
    setIsOpen(!isOpen);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        handleToggle();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev < options.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : options.length - 1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < options.length) {
        onChange(options[highlightedIndex].value);
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="w-full bg-white border border-[#E8D8C5] hover:border-[#B65332]/50 rounded-xl px-3.5 py-2.5 text-xs text-[#49372C] font-medium focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332] transition-all shadow-xs cursor-pointer flex items-center justify-between text-left"
      >
        <span className="truncate pr-2">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-[#49372C]/60 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#B65332]' : ''}`} />
      </button>

      {isOpen && dropdownPosition && ReactDOM.createPortal(
        (
          <div
            id="custom-dropdown-portal"
            style={{
              position: 'absolute',
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              width: `${dropdownPosition.width}px`,
              zIndex: 99999,
            }}
            className="bg-white border border-[#E8D8C5] rounded-xl shadow-2xl py-1.5 max-h-64 overflow-y-auto animate-fadeIn"
            role="listbox"
          >
            {options.map((opt, index) => {
              const isSelected = opt.value === value;
              const isHighlighted = index === highlightedIndex;

              return (
                <div
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    buttonRef.current?.focus();
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={`px-3.5 py-2.5 text-xs cursor-pointer transition-colors flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#F7F1E9] text-[#B65332] font-semibold border-l-4 border-[#B65332]'
                      : isHighlighted
                      ? 'bg-[#F7F1E9]/70 text-[#49372C]'
                      : 'text-[#49372C] hover:bg-[#F7F1E9]/50'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="font-medium truncate">{opt.label}</div>
                    {opt.subLabel && <div className="text-[10px] text-[#49372C]/60 truncate mt-0.5">{opt.subLabel}</div>}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E8D8C5]/50 text-[#49372C]">
                        {opt.badge}
                      </span>
                    )}
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#B65332]" />}
                  </div>
                </div>
              );
            })}
          </div>
        ),
        document.body
      )}
    </div>
  );
};
