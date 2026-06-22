"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CountryCodeOption {
  id: string;
  code: string;
  flag: string;
  name?: string;
}

interface SearchableCountryCodeProps {
  options: CountryCodeOption[];
  value?: string;
  onValueChange: (value: string, code: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function SearchableCountryCode({
  options,
  value,
  onValueChange,
  placeholder = "+91",
  className,
  disabled = false,
}: SearchableCountryCodeProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
  const highlightSourceRef = React.useRef<"keyboard" | "mouse" | "open">("open");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const selectedOption = options.find((option) => option.id === value);

  // Filter options based on search term
  const filteredOptions = React.useMemo(() => {
    if (!searchTerm) return options;
    const term = searchTerm.toLowerCase();
    return options.filter(
      (option) =>
        option.code.includes(term) ||
        option.id.toLowerCase().includes(term) ||
        option.name?.toLowerCase().includes(term)
    );
  }, [options, searchTerm]);

  // Scroll highlighted item into view
  React.useEffect(() => {
    if (isOpen && listRef.current && highlightedIndex >= 0 && highlightSourceRef.current !== "mouse") {
      const highlightedElement = listRef.current.children[highlightedIndex] as HTMLElement;
      if (highlightedElement) {
        highlightedElement.scrollIntoView({ block: "center" });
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
        highlightSourceRef.current = "keyboard";
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        highlightSourceRef.current = "keyboard";
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          const opt = filteredOptions[highlightedIndex];
          onValueChange(opt.id, opt.code);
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
    highlightSourceRef.current = "keyboard";
    setHighlightedIndex(0);
  };

  const handleOptionClick = (option: CountryCodeOption) => {
    onValueChange(option.id, option.code);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleTriggerClick = () => {
    if (!disabled) {
      const nextOpen = !isOpen;

      if (nextOpen && value) {
        const selectedIndex = options.findIndex((o) => o.id === value);
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : -1);
      } else {
        setHighlightedIndex(-1);
      }

      setIsOpen(nextOpen);
      setSearchTerm("");
      highlightSourceRef.current = "open";
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger / Input Field */}
      <div
        onClick={handleTriggerClick}
        className={cn(
          "flex items-center justify-between w-full h-11 px-3 border border-border rounded-md bg-background dark:bg-slate-700 dark:border-slate-600 cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed bg-muted dark:bg-slate-800",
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
            placeholder={selectedOption ? `${selectedOption.flag} ${selectedOption.code}` : placeholder}
            className="flex-1 bg-transparent text-sm text-foreground dark:text-slate-50 placeholder:text-muted-foreground dark:placeholder:text-slate-400 border-none"
            style={{ outline: "none", boxShadow: "none" }}
          />
        ) : (
          <span className={cn("text-sm truncate flex-1 text-foreground dark:text-slate-50", !value && "text-muted-foreground dark:text-slate-400")}>
            {selectedOption ? (
              <span className="flex items-center gap-1.5">
                <img 
                  src={`https://flagcdn.com/w20/${selectedOption.id.toLowerCase()}.png`}
                  srcSet={`https://flagcdn.com/w40/${selectedOption.id.toLowerCase()}.png 2x`}
                  width="20"
                  height="15"
                  alt={selectedOption.name || selectedOption.id}
                  className="shrink-0"
                />
                <span>{selectedOption.code}</span>
              </span>
            ) : (
              placeholder
            )}
          </span>
        )}
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground dark:text-slate-400 transition-transform flex-shrink-0 ml-1",
            isOpen && "rotate-180"
          )}
        />
      </div>

      {/* Dropdown - Opens downward */}
      {isOpen && (
        <div className="absolute z-50 w-48 top-full mt-1 bg-background dark:bg-slate-800 border border-border dark:border-slate-700 rounded-md shadow-lg overflow-hidden">
          {/* Options List */}
          <div ref={listRef} className="max-h-52 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-muted-foreground dark:text-slate-400 text-sm">No results found</div>
            ) : (
              filteredOptions.map((option, index) => (
                <div
                  key={option.id}
                  onClick={() => handleOptionClick(option)}
                  onMouseEnter={() => {
                    highlightSourceRef.current = "mouse";
                    setHighlightedIndex(index);
                  }}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2.5 cursor-pointer text-[15px] text-foreground dark:text-slate-50",
                    highlightedIndex === index && "bg-muted dark:bg-slate-700",
                    value === option.id && "bg-primary/10 dark:bg-primary/20 text-primary dark:text-primary font-medium"
                  )}
                >
                  <img 
                    src={`https://flagcdn.com/w20/${option.id.toLowerCase()}.png`}
                    srcSet={`https://flagcdn.com/w40/${option.id.toLowerCase()}.png 2x`}
                    width="20"
                    height="15"
                    alt={option.name || option.id}
                    className="flex-shrink-0"
                    onError={(e) => {
                      // Fallback to emoji if image fails to load
                      e.currentTarget.style.display = 'none';
                      const span = document.createElement('span');
                      span.className = 'emoji-font text-2xl';
                      span.textContent = option.flag;
                      e.currentTarget.parentElement?.insertBefore(span, e.currentTarget);
                    }}
                  />
                  <span>{option.code}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
