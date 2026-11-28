import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState, useId } from 'react';
import { input as inputClass } from '@/services/theme';

// Generic searchable dropdown. options: [{ id, label, subLabel?, searchable? }]
export default function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Search...',
  noResultsText = 'No matching results',
  id,
  'aria-label': ariaLabel,
}) {
  const [searchText, setSearchText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const generatedId = useId();
  const listboxId = `combobox-listbox-${id || generatedId}`;

  const selectedOption = options.find(o => o.id === value) || null;

  // Sync external value changes
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setSearchText(selectedOption ? selectedOption.label : '');
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchText(selectedOption ? selectedOption.label : '');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedOption]);

  const q = searchText.trim().toLowerCase();
  const filteredOptions =
    !q || (selectedOption && q === selectedOption.label.toLowerCase())
      ? options
      : options.filter(o =>
          (o.searchable || o.label).toLowerCase().includes(q)
        );

  function selectOption(option) {
    onChange(option.id);
    setSearchText(option.label);
    setIsOpen(false);
  }

  function handleKeyDown(e) {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(i => Math.min(i + 1, filteredOptions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const option = filteredOptions[highlightedIndex];
      if (option) selectOption(option);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchText(selectedOption ? selectedOption.label : '');
      inputRef.current?.blur();
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-label={ariaLabel}
          aria-autocomplete="list"
          value={searchText}
          onChange={e => {
            setSearchText(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(0);
            if (value) onChange('');
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={inputClass + ' pr-8'}
        />
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
        />
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg"
        >
          {filteredOptions.length === 0 ? (
            <p className="px-3 py-2 text-sm text-gray-400">{noResultsText}</p>
          ) : (
            filteredOptions.map((o, i) => (
              <button
                key={o.id || `combobox-opt-${i}`}
                type="button"
                role="option"
                aria-selected={o.id === value}
                onMouseDown={e => e.preventDefault()}
                onClick={() => selectOption(o)}
                onMouseEnter={() => setHighlightedIndex(i)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition cursor-pointer ${
                  i === highlightedIndex
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700'
                }`}
              >
                <span className="truncate">{o.label}</span>
                {o.subLabel && (
                  <span className="ml-2 shrink-0 text-xs text-gray-400">
                    {o.subLabel}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
