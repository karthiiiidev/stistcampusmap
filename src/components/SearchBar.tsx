import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Search, X, MapPin, Building as BuildingIcon, ArrowUpRight, Compass } from 'lucide-react';
import { Building, Destination } from '../types/campus';
import {
  searchWhitelist,
  APPROVED_SEARCH_WHITELIST,
  SearchResultItem,
  ApprovedSearchItem,
} from '../data/searchWhitelist';

interface SearchBarProps {
  buildings: Building[];
  destinations: Destination[];
  onSelectItem: (item: Building | Destination) => void;
  selectedItem: Building | Destination | null;
}

// 4 curated quick-access chips drawn exclusively from the approved 14 whitelist
const QUICK_ACCESS_IDS = ['campus-canteen', 'block-a', 'block-d', 'college-ground'];

export const SearchBar: React.FC<SearchBarProps> = ({
  buildings,
  destinations,
  onSelectItem,
  selectedItem,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Strict whitelist search results memoized
  const filteredResults: SearchResultItem[] = useMemo(() => {
    if (!query.trim()) return [];
    return searchWhitelist(query, buildings, destinations);
  }, [query, buildings, destinations]);

  // Quick access items resolved from approved whitelist
  const quickAccessItems = useMemo(() => {
    return QUICK_ACCESS_IDS.map((id) => {
      const approved = APPROVED_SEARCH_WHITELIST.find((a) => a.id === id);
      if (!approved) return null;
      let record: Building | Destination | undefined;
      if (approved.type === 'building') {
        record = buildings.find((b) => b.id === id);
      } else {
        record = destinations.find((d) => d.id === id);
      }
      return record && approved ? { approved, record } : null;
    }).filter(Boolean) as Array<{ approved: ApprovedSearchItem; record: Building | Destination }>;
  }, [buildings, destinations]);

  // Selection handler
  const handleSelect = useCallback(
    (item: Building | Destination) => {
      onSelectItem(item);
      setQuery('');
      setIsOpen(false);
      setHighlightedIndex(-1);
      inputRef.current?.blur();
    },
    [onSelectItem]
  );

  // Clear handler
  const handleClear = useCallback(() => {
    setQuery('');
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if ((e.key === 'ArrowDown' || e.key === 'Enter') && query.trim()) {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredResults.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredResults.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredResults.length) {
        handleSelect(filteredResults[highlightedIndex].item);
      } else if (filteredResults.length > 0) {
        handleSelect(filteredResults[0].item);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        listRef.current &&
        !listRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="search-box-wrapper" role="search">
      {/* Brand Identity / Search Icon Badge */}
      <div className="search-brand-badge" title="STIST Campus Navigation by karthiiii.dev">
        <img
          src="/favicon.svg"
          alt="karthiiii.dev"
          className="search-brand-logo-img"
          width="20"
          height="20"
        />
      </div>

      <input
        ref={inputRef}
        type="search"
        id="campus-search-input"
        className="search-input-box"
        placeholder="Search campus destinations"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={() => {
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        aria-label="Search STIST campus destinations"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-controls="campus-search-results"
        autoComplete="off"
        spellCheck="false"
      />

      {hasQuery ? (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClear}
          aria-label="Clear search input"
          id="btn-clear-search"
        >
          <X size={15} strokeWidth={2.2} />
        </button>
      ) : (
        <div className="search-icon-right" aria-hidden="true">
          <Search size={16} strokeWidth={2} />
        </div>
      )}

      {/* Autocomplete Results Panel */}
      {isOpen && (
        <div
          ref={listRef}
          id="campus-search-results"
          className="search-results-panel"
          role="listbox"
          aria-label="Search suggestions"
        >
          {/* State 1: Active query with matches */}
          {hasQuery && filteredResults.length > 0 && (
            filteredResults.map((result, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isSelected = selectedItem?.id === result.item.id;

              return (
                <button
                  type="button"
                  key={`${result.approvedItem.type}-${result.approvedItem.id}`}
                  className={`search-result-item ${
                    isHighlighted ? 'highlighted' : ''
                  } ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelect(result.item)}
                  role="option"
                  aria-selected={isHighlighted}
                  id={`search-result-${result.approvedItem.id}`}
                >
                  <div className="search-result-icon-box" aria-hidden="true">
                    {result.approvedItem.type === 'building' ? (
                      <BuildingIcon size={15} strokeWidth={2} />
                    ) : (
                      <MapPin size={15} strokeWidth={2} />
                    )}
                  </div>

                  <div className="search-result-info">
                    <div className="search-result-header-row">
                      <span className="search-result-title">
                        {result.approvedItem.displayName}
                      </span>
                      <span className="search-result-category-badge">
                        {result.approvedItem.categoryLabel}
                      </span>
                    </div>
                    <div className="search-result-subtitle">
                      {result.approvedItem.subtitle}
                    </div>
                  </div>

                  <ArrowUpRight
                    size={14}
                    strokeWidth={2}
                    style={{ opacity: 0.5, flexShrink: 0 }}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}

          {/* State 2: Active query with NO matches */}
          {hasQuery && filteredResults.length === 0 && (
            <div className="search-empty-state">
              <span className="search-empty-title">
                No destinations found matching &ldquo;{query.trim()}&rdquo;
              </span>
              <span className="search-empty-hint">
                Try searching for Canteen, Block A, College Ground, or Workshops
              </span>
            </div>
          )}

          {/* State 3: Empty query - compact quick access drawn exclusively from approved whitelist */}
          {!hasQuery && (
            <div className="search-quick-panel">
              <div className="search-quick-header">
                <Compass size={12} strokeWidth={2.2} />
                <span>QUICK DESTINATIONS</span>
              </div>
              <div className="search-quick-chips">
                {quickAccessItems.map(({ approved, record }) => (
                  <button
                    type="button"
                    key={`quick-${approved.id}`}
                    className="search-quick-chip"
                    onClick={() => handleSelect(record)}
                    id={`quick-chip-${approved.id}`}
                  >
                    {approved.type === 'building' ? (
                      <BuildingIcon size={12} strokeWidth={2} />
                    ) : (
                      <MapPin size={12} strokeWidth={2} />
                    )}
                    <span>{approved.displayName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
