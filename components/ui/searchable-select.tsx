"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption {
  value: string;
  label: string;
  flag?: string;
}

interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function SearchableSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  className,
  disabled = false,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const selectedOption = options.find((option) => option.value === value);

  // Filter options based on search term
  const filteredOptions = React.useMemo(() => {
    if (!searchTerm) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [options, searchTerm]);

  // Reset highlighted index when filtered options change
  React.useEffect(() => {
    setHighlightedIndex(-1);
  }, [filteredOptions]);

  // Scroll highlighted item into view
  React.useEffect(() => {
    if (isOpen && listRef.current && highlightedIndex >= 0) {
      const highlightedElement = listRef.current.children[highlightedIndex] as HTMLElement;
      if (highlightedElement) {
        highlightedElement.scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightedIndex, isOpen]);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus input when dropdown opens
  React.useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          onValueChange(filteredOptions[highlightedIndex].value);
          setIsOpen(false);
          setSearchTerm("");
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSearchTerm("");
        break;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setHighlightedIndex(0);
  };

  const handleOptionClick = (optionValue: string) => {
    onValueChange(optionValue);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleTriggerClick = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      setSearchTerm("");
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Dropdown - Opens upward */}
      {isOpen && (
        <div className="absolute z-50 w-full bottom-full mb-1 bg-background dark:bg-slate-800 border border-border dark:border-slate-700 rounded-md shadow-lg overflow-hidden">
          {/* Options List */}
          <div ref={listRef} className="max-h-52 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-muted-foreground dark:text-slate-400 text-sm">No results found</div>
            ) : (
              filteredOptions.map((option, index) => (
                <div
                  key={option.value}
                  onClick={() => handleOptionClick(option.value)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2.5 cursor-pointer text-[15px]",
                    highlightedIndex === index && "bg-muted dark:bg-slate-700",
                    value === option.value && "bg-[#0D9488]/10 dark:bg-[#0D9488]/20 text-[#0D9488] font-medium"
                  )}
                >
                  {option.flag && option.value && (
                    <img 
                      src={`https://flagcdn.com/w20/${option.value.toLowerCase()}.png`}
                      srcSet={`https://flagcdn.com/w40/${option.value.toLowerCase()}.png 2x`}
                      width="20"
                      height="15"
                      alt={option.label}
                      className="flex-shrink-0"
                      onError={(e) => {
                        // Fallback to emoji if image fails to load
                        e.currentTarget.style.display = 'none';
                        const span = document.createElement('span');
                        span.className = 'text-base';
                        span.textContent = option.flag || '';
                        e.currentTarget.parentElement?.insertBefore(span, e.currentTarget);
                      }}
                    />
                  )}
                  <span className="truncate text-foreground dark:text-slate-50">{option.label}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Trigger / Input Field */}
      <div
        onClick={handleTriggerClick}
        className={cn(
          "flex items-center justify-between w-full px-3 border rounded-md bg-background cursor-pointer h-11",
          "dark:bg-slate-700 dark:border-slate-600",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
        style={{ outline: "none", boxShadow: "none" }}
      >
        {isOpen ? (
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            placeholder={selectedOption?.label || placeholder}
            className="flex-1 bg-transparent text-[16px] text-foreground dark:text-slate-50 placeholder:text-muted-foreground dark:placeholder:text-slate-400 border-none"
            style={{ outline: "none", boxShadow: "none" }}
          />
        ) : (
          <span className={cn("text-[16px] truncate flex-1 text-foreground dark:text-slate-50", !value && "text-muted-foreground dark:text-slate-400")}>
            {selectedOption ? (
              <span className="flex items-center gap-2">
                {selectedOption.flag && selectedOption.value && (
                  <img 
                    src={`https://flagcdn.com/w20/${selectedOption.value.toLowerCase()}.png`}
                    srcSet={`https://flagcdn.com/w40/${selectedOption.value.toLowerCase()}.png 2x`}
                    width="20"
                    height="15"
                    alt={selectedOption.label}
                    className="flex-shrink-0"
                    onError={(e) => {
                      // Fallback to emoji if image fails
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                {selectedOption.label}
              </span>
            ) : (
              placeholder
            )}
          </span>
        )}
        <ChevronDown
          className={cn(
            "h-5 w-5 text-muted-foreground dark:text-slate-400 transition-transform flex-shrink-0 ml-2",
            isOpen && "rotate-180"
          )}
        />
      </div>
    </div>
  );
}
