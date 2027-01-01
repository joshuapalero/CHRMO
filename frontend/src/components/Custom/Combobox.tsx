import { useState, useRef, useEffect, useLayoutEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface ComboboxProps<T extends string> {
  options: readonly Option<T>[];
  value: T | undefined | null;
  onChange: (value: T) => void;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  error?: boolean;
  disabled?: boolean;
}

export default function Combobox<T extends string>({ 
  options, 
  value, 
  onChange, 
  placeholder = "Select option", 
  className = "",
  buttonClassName = "",
  error = false,
  disabled = false
}: ComboboxProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Measure button position for portal
  useLayoutEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  }, [isOpen]);

  // Focus search input without scrolling when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus({ preventScroll: true });
    }
  }, [isOpen]);

  // Handle outside click & scroll (to close)
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target;
      if (
        dropdownRef.current && 
        target instanceof Node &&
        !dropdownRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    };

    const handleScroll = (e: Event) => {
       const target = e.target;
       // Ignore scroll events inside the dropdown itself
       if (dropdownRef.current && target instanceof Node && dropdownRef.current.contains(target)) return;
       
       requestAnimationFrame(() => {
           if (buttonRef.current && dropdownRef.current) {
               const rect = buttonRef.current.getBoundingClientRect();
               dropdownRef.current.style.top = `${rect.bottom + 8}px`;
               dropdownRef.current.style.left = `${rect.left}px`;
               dropdownRef.current.style.width = `${rect.width}px`;
           }
       });
    };

    const handleResize = () => {
       if (buttonRef.current) {
          const rect = buttonRef.current.getBoundingClientRect();
          setPosition({
            top: rect.bottom + 8,
            left: rect.left,
            width: rect.width
          });
       }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    return options.filter(option => 
      String(option.label).toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search]);

  const selectedOption = useMemo(() => {
    if (!value) return null;
    return options.find(o => String(o.value) === String(value)) || null;
  }, [options, value]);

  return (
    <div className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between border rounded-sm transition-colors
          ${error ? "border-red-600" : isOpen ? "border-emerald-700 ring-2 ring-emerald-700/15" : "border-zinc-300"}
          ${disabled ? "bg-zinc-100 text-zinc-500 cursor-not-allowed" : "bg-white text-zinc-950"}
          ${buttonClassName} px-3.5 py-2 focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 text-left min-h-[42px] text-[15px] leading-snug`}
      >
        <span className={`block truncate ${!selectedOption ? "text-zinc-500 font-normal" : "text-zinc-950 font-normal"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-zinc-500 transition-transform duration-150 flex-shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.12, ease: "easeOut" }}
              style={{
                position: "fixed",
                top: position.top,
                left: position.left,
                width: position.width,
                zIndex: 9999,
                maxWidth: "100vw"
              }}
              className="bg-white border border-zinc-300 rounded-sm shadow-md overflow-hidden"
            >
              <div className="p-2.5 border-b border-zinc-200 sticky top-0 bg-white z-10">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search options..."
                  className="saas-input min-h-[38px] py-1.5 text-sm"
                  ref={searchInputRef}
                />
              </div>

              <ul
                className="max-h-[280px] overflow-y-auto py-1 scrollbar-premium"
                style={{
                  scrollBehavior: 'smooth',
                  WebkitOverflowScrolling: 'touch'
                }}
              >
                {filteredOptions.length === 0 ? (
                  <li className="px-3.5 py-5 text-sm text-zinc-500 text-center">No results found.</li>
                ) : (
                  filteredOptions.map((option, idx) => {
                    const isSelected = String(option.value) === String(value);
                    return (
                      <li
                        key={`${String(option.value)}-${idx}`}
                        onClick={() => {
                          onChange(option.value);
                          setIsOpen(false);
                          setSearch("");
                        }}
                        className={`px-3.5 py-2.5 text-sm cursor-pointer flex items-center justify-between transition-colors ${
                          isSelected
                            ? "bg-emerald-50 text-emerald-900 font-medium"
                            : "text-zinc-800 hover:bg-zinc-50 font-normal"
                        }`}
                      >
                        <span className="flex-1 pr-2 truncate">{option.label}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        )}
                      </li>
                    );
                  })
                )}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
