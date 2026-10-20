import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, MapPin, Building as BuildingIcon, ArrowUpRight } from 'lucide-react';
import { Building, Destination } from '../types/campus';

interface SearchBarProps {
  buildings: Building[];
  destinations: Destination[];
  onSelectItem: (item: Building | Destination) => void;
  selectedItem: Building | Destination | null;
}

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

  // Unified searchable dataset with parent building context
  const allSearchableItems = useMemo(() => {
    const list: Array<{
      item: Building | Destination;
      type: 'building' | 'destination';
      category: string;
      name: string;
      aliases: string[];
      parentBuilding?: Building;
      floor?: string;
      roomNumber?: string;
    }> = [];

    buildings.forEach((b) => {
      list.push({
        item: b,
        type: 'building',
        category: b.category || 'building',
        name: b.name,
        aliases: b.aliases || [],
      });
    });

    destinations.forEach((d) => {
      const parent = d.parentBuildingId
        ? buildings.find((b) => b.id === d.parentBuildingId)
        : undefined;

      list.push({
        item: d,
        type: 'destination',
        category: d.category || 'facility',
        name: d.name,
        aliases: d.aliases || [],
        parentBuilding: parent,
        floor: d.floor,
        roomNumber: d.roomNumber,
      });
    });

    return list;
  }, [buildings, destinations]);

  // Filter items matching query
  const filteredResults = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return [];

    return allSearchableItems
      .filter((entry) => {
        if (entry.name.toLowerCase().includes(cleanQuery)) return true;
        if (entry.aliases.some((a) => a.toLowerCase().includes(cleanQuery))) return true;
        if (entry.parentBuilding && entry.parentBuilding.name.toLowerCase().includes(cleanQuery)) return true;
        if (entry.item.description.toLowerCase().includes(cleanQuery)) return true;
        return false;
      })
      .slice(0, 8);
  }, [allSearchableItems, query]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || filteredResults.length === 0) {
      if (e.key === 'ArrowDown' && query.trim()) {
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

  const handleSelect = (item: Building | Destination) => {
    onSelectItem(item);
    setQuery('');
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    setQuery('');
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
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

  return (
    <div className="search-box-wrapper" role="search">
      {/* Brand Identity / Search Icon Badge */}
      <div className="search-brand-badge" title="STIST Campus Navigation by karthiiii.dev">
        <img
          src="/favicon.svg"
          alt="karthiiii.dev"
          className="search-brand-logo-img"
          width="22"
          height="22"
        />
      </div>

      <input
        ref={inputRef}
        type="search"
        id="campus-search-input"
        className="search-input-box"
        placeholder="Search campus buildings, rooms, labs…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={() => {
          if (query.trim()) setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        aria-label="Search STIST campus destinations"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-controls="campus-search-results"
        autoComplete="off"
        spellCheck="false"
      />

      {query ? (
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
      {isOpen && query.trim().length > 0 && (
        <div
          ref={listRef}
          id="campus-search-results"
          className="search-results-panel"
          role="listbox"
          aria-label="Search suggestions"
        >
          {filteredResults.length === 0 ? (
            <div className="search-empty-state">
              <span>No locations found matching &ldquo;{query}&rdquo;</span>
              <span className="search-empty-hint">Try searching for Main Block, Library, Canteen, or Swing and Bench</span>
            </div>
          ) : (
            filteredResults.map((result, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isSelected = selectedItem?.id === result.item.id;

              // Construct concise subtitle
              let subtitle = '';
              if (result.parentBuilding) {
                subtitle = `Inside ${result.parentBuilding.name}`;
                if (result.floor) subtitle += ` • ${result.floor}`;
                if (result.roomNumber) subtitle += ` (${result.roomNumber})`;
              } else if (result.type === 'building') {
                subtitle = 'Campus Building';
              } else {
                subtitle = 'Outdoor Destination';
              }

              // Human-readable category label
              const categoryLabel = result.type === 'building' ? 'BUILDING' : result.category.replace('_', ' ').toUpperCase();

              return (
                <button
                  type="button"
                  key={`${result.type}-${result.item.id}`}
                  className={`search-result-item ${
                    isHighlighted ? 'highlighted' : ''
                  } ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelect(result.item)}
                  role="option"
                  aria-selected={isHighlighted}
                  id={`search-result-${result.item.id}`}
                >
                  <div className="search-result-icon-box" aria-hidden="true">
                    {result.type === 'building' ? (
                      <BuildingIcon size={15} strokeWidth={2} />
                    ) : (
                      <MapPin size={15} strokeWidth={2} />
                    )}
                  </div>

                  <div className="search-result-info">
                    <div className="search-result-header-row">
                      <span className="search-result-title">{result.name}</span>
                      <span className="search-result-category-badge">{categoryLabel}</span>
                    </div>
                    <div className="search-result-subtitle">{subtitle}</div>
                  </div>

                  <ArrowUpRight size={14} strokeWidth={2} style={{ opacity: 0.5, flexShrink: 0 }} />
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
