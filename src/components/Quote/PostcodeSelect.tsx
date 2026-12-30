import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { FIELD_CLASS } from '../ui/fields';

type RawPostcodeTuple = [postcode: string, locality: string, state: string];

export type AuPostcodeOption = {
  postcode: string;
  locality: string;
  state: string;
  /** Stored & displayed value, e.g. "2000, SYDNEY NSW". */
  value: string;
  /** Lowercased search haystack. */
  searchText: string;
};

const MAX_VISIBLE_RESULTS = 60;

const toOption = ([postcode, locality, state]: RawPostcodeTuple): AuPostcodeOption => {
  const value = `${postcode}, ${locality} ${state}`;
  return {
    postcode,
    locality,
    state,
    value,
    searchText: `${postcode} ${locality} ${state}`.toLowerCase(),
  };
};

/** Shown immediately when the dropdown opens before the user types a query. */
const POPULAR_POSTCODES: AuPostcodeOption[] = (
  [
    ['2000', 'SYDNEY', 'NSW'],
    ['3000', 'MELBOURNE', 'VIC'],
    ['4000', 'BRISBANE', 'QLD'],
    ['6000', 'PERTH', 'WA'],
    ['5000', 'ADELAIDE', 'SA'],
    ['2600', 'CANBERRA', 'ACT'],
    ['7000', 'HOBART', 'TAS'],
    ['0800', 'DARWIN', 'NT'],
    ['4217', 'SURFERS PARADISE', 'QLD'],
    ['2300', 'NEWCASTLE', 'NSW'],
    ['3220', 'GEELONG', 'VIC'],
    ['2500', 'WOLLONGONG', 'NSW'],
    ['4551', 'CALOUNDRA', 'QLD'],
    ['4810', 'TOWNSVILLE', 'QLD'],
  ] as RawPostcodeTuple[]
).map(toOption);

let cachedPostcodes: AuPostcodeOption[] | null = null;
let loadPromise: Promise<AuPostcodeOption[]> | null = null;

/** Lazy-loads the full dataset (18,341 AU postcodes) once and caches it in memory. */
const loadAllAuPostcodes = (): Promise<AuPostcodeOption[]> => {
  if (cachedPostcodes) return Promise.resolve(cachedPostcodes);
  if (!loadPromise) {
    loadPromise = import('../../data/auPostcodes.json').then((module) => {
      const tuples = (module.default ?? module) as RawPostcodeTuple[];
      cachedPostcodes = tuples.map(toOption);
      return cachedPostcodes;
    });
  }
  return loadPromise;
};

const searchPostcodes = (
  dataset: AuPostcodeOption[],
  rawQuery: string
): { items: AuPostcodeOption[]; totalMatches: number } => {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return { items: POPULAR_POSTCODES, totalMatches: dataset.length };
  }

  const tokens = query.replace(/,/g, ' ').split(/\s+/).filter(Boolean);
  const firstToken = tokens[0] ?? '';

  const exactPostcode: AuPostcodeOption[] = [];
  const prefixPostcode: AuPostcodeOption[] = [];
  const prefixLocality: AuPostcodeOption[] = [];
  const otherMatches: AuPostcodeOption[] = [];

  for (let i = 0; i < dataset.length; i += 1) {
    const item = dataset[i];
    let matchesAll = true;
    for (let t = 0; t < tokens.length; t += 1) {
      if (!item.searchText.includes(tokens[t])) {
        matchesAll = false;
        break;
      }
    }
    if (!matchesAll) continue;

    if (item.postcode === firstToken) {
      exactPostcode.push(item);
    } else if (item.postcode.startsWith(firstToken)) {
      prefixPostcode.push(item);
    } else if (item.locality.toLowerCase().startsWith(firstToken)) {
      prefixLocality.push(item);
    } else {
      otherMatches.push(item);
    }
  }

  const totalMatches =
    exactPostcode.length +
    prefixPostcode.length +
    prefixLocality.length +
    otherMatches.length;

  const combined = [
    ...exactPostcode,
    ...prefixPostcode,
    ...prefixLocality,
    ...otherMatches,
  ].slice(0, MAX_VISIBLE_RESULTS);

  return { items: combined, totalMatches };
};

/** Crisp inline SVG Australian flag — renders consistently across all OSes/browsers. */
export const AustraliaFlag: React.FC<{ className?: string }> = ({
  className = 'h-3.5 w-5',
}) => {
  const clipId = useId();

  return (
    <svg
      viewBox="0 0 28 20"
      aria-hidden="true"
      className={`${className} shrink-0 overflow-hidden rounded-[2px] border border-black/10`}
    >
      <rect width="28" height="20" fill="#012169" />

      {/* Union Jack canton */}
      <clipPath id={clipId}>
        <rect width="14" height="10" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path d="M0 0 L14 10 M14 0 L0 10" stroke="#FFFFFF" strokeWidth="2.4" />
        <path d="M0 0 L14 10 M14 0 L0 10" stroke="#E4002B" strokeWidth="1" />
        <path d="M7 0 V10 M0 5 H14" stroke="#FFFFFF" strokeWidth="3.2" />
        <path d="M7 0 V10 M0 5 H14" stroke="#E4002B" strokeWidth="1.8" />
      </g>

      {/* Commonwealth Star */}
      <polygon
        points="7,12.2 7.6,13.9 9.3,13.5 8.1,14.8 9.1,16.3 7.4,15.6 7,17.4 6.6,15.6 4.9,16.3 5.9,14.8 4.7,13.5 6.4,13.9"
        fill="#FFFFFF"
      />

      {/* Southern Cross */}
      <circle cx="21" cy="4" r="1.05" fill="#FFFFFF" />
      <circle cx="17.5" cy="9.2" r="1.05" fill="#FFFFFF" />
      <circle cx="24.4" cy="8.2" r="1.05" fill="#FFFFFF" />
      <circle cx="21" cy="15.8" r="1.15" fill="#FFFFFF" />
      <circle cx="22.8" cy="11.4" r="0.7" fill="#FFFFFF" />
    </svg>
  );
};

export type PostcodeSelectProps = {
  id: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
};

const PostcodeSelect: React.FC<PostcodeSelectProps> = ({
  id,
  value,
  placeholder,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [allPostcodes, setAllPostcodes] = useState<AuPostcodeOption[]>(
    () => cachedPostcodes ?? POPULAR_POSTCODES
  );
  const [loading, setLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Keep input text synced when value changes externally.
  useEffect(() => {
    setQuery(value);
  }, [value]);

  const ensureDatasetLoaded = () => {
    if (cachedPostcodes) {
      if (allPostcodes !== cachedPostcodes) setAllPostcodes(cachedPostcodes);
      return;
    }
    setLoading(true);
    loadAllAuPostcodes()
      .then((loaded) => setAllPostcodes(loaded))
      .finally(() => setLoading(false));
  };

  // Close when clicking outside and restore the committed value.
  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery(value);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open, value]);

  // If the input text equals the already selected value, show popular/all options
  // so reopening the dropdown lets the user pick a different postcode right away.
  const effectiveQuery = open && query === value ? '' : query;

  const { items, totalMatches } = useMemo(
    () => searchPostcodes(allPostcodes, effectiveQuery),
    [allPostcodes, effectiveQuery]
  );

  useEffect(() => {
    setHighlightedIndex(0);
  }, [effectiveQuery, open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeItem = listRef.current.children[highlightedIndex] as HTMLElement | undefined;
    activeItem?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, open]);

  const selectOption = (option: AuPostcodeOption) => {
    onChange(option.value);
    setQuery(option.value);
    setOpen(false);
  };

  const clearSelection = () => {
    onChange('');
    setQuery('');
    setOpen(true);
    ensureDatasetLoaded();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'Enter') {
        event.preventDefault();
        ensureDatasetLoaded();
        setOpen(true);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        items.length ? (prev - 1 + items.length) % items.length : 0
      );
    } else if (event.key === 'Enter') {
      if (items[highlightedIndex]) {
        event.preventDefault();
        selectOption(items[highlightedIndex]);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      setQuery(value);
    }
  };

  const listboxId = `${id}-listbox`;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
          <AustraliaFlag />
        </span>

        <input
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          placeholder={placeholder}
          onFocus={() => {
            ensureDatasetLoaded();
            setOpen(true);
          }}
          onClick={() => {
            ensureDatasetLoaded();
            setOpen(true);
          }}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            if (!next.trim() && value) onChange('');
            if (!open) {
              ensureDatasetLoaded();
              setOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          className={`${FIELD_CLASS} pl-11 ${value || query ? 'pr-16' : 'pr-10'}`}
        />

        {(value || query) && (
          <button
            type="button"
            aria-label="Clear postcode"
            onClick={clearSelection}
            className="absolute right-9 top-1/2 -translate-y-1/2 rounded p-1 text-muted-placeholder transition-colors hover:text-ink"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? 'Close postcode list' : 'Open postcode list'}
          onClick={() => {
            ensureDatasetLoaded();
            setOpen((current) => !current);
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`h-4 w-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-lg border border-black/10 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-black/5 bg-[#f7f8fa] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            <span>
              {effectiveQuery
                ? `${totalMatches.toLocaleString()} match${totalMatches === 1 ? '' : 'es'}`
                : 'Popular Australian Postcodes'}
            </span>
            <span>
              {loading
                ? 'Loading AU postcodes...'
                : `${allPostcodes.length.toLocaleString()} AU locations`}
            </span>
          </div>

          {items.length > 0 ? (
            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              className="max-h-64 overflow-y-auto py-1"
            >
              {items.map((option, index) => {
                const isSelected = option.value === value;
                const isHighlighted = index === highlightedIndex;

                return (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      selectOption(option);
                    }}
                    className={`flex cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-sm transition-colors ${
                      isSelected
                        ? 'bg-brand-soft font-semibold text-ink'
                        : isHighlighted
                          ? 'bg-brand-soft/50 text-ink'
                          : 'text-ink hover:bg-brand-soft/40'
                    }`}
                  >
                    <AustraliaFlag />
                    <span className="font-bold tabular-nums text-ink">{option.postcode}</span>
                    <span className="truncate text-ink">{option.locality}</span>
                    <span className="ml-auto shrink-0 rounded bg-black/5 px-1.5 py-0.5 text-[11px] font-semibold text-muted">
                      {option.state}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-5 text-center text-sm text-muted">
              No Australian postcode or suburb found for &ldquo;{query}&rdquo;.
            </p>
          )}

          {effectiveQuery && totalMatches > MAX_VISIBLE_RESULTS && (
            <p className="border-t border-black/5 bg-[#f7f8fa] px-3.5 py-1.5 text-center text-[11px] text-muted">
              Showing top {MAX_VISIBLE_RESULTS} of {totalMatches.toLocaleString()} results — keep
              typing to narrow down.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default PostcodeSelect;
