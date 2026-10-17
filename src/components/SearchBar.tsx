import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, MapPin, Building as BuildingIcon, ChevronRight } from 'lucide-react';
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

  // Combine items for unified search
  const allSearchableItems = useMemo(() => {
    const list: Array<{
      item: Building | Destination;
      type: 'building' | 'destination';
      name: string;
      category: string;
      aliases: string[];
      parentBuilding?: Building;
      verificationStatus: string;
    }> = [];

    buildings.forEach((b) => {
      list.push({
        item: b,
        type: 'building',
        name: b.name,
        category: b.category,
        aliases: b.aliases || [],
        verificationStatus: b.verificationStatus,
      });
    });

    destinations.forEach((d) => {
      const parent = d.parentBuildingId
        ? buildings.find((b) => b.id === d.parentBuildingId)
        : undefined;

      list.push({
        item: d,
        type: 'destination',
        name: d.name,
        category: d.category,
        aliases: d.aliases || [],
        parentBuilding: parent,
        verificationStatus: d.verificationStatus,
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
        // Direct name match
        if (entry.name.toLowerCase().includes(cleanQuery)) return true;

        // Alias match
        if (entry.aliases.some((a) => a.toLowerCase().includes(cleanQuery)))
          return true;

        // Category match
        if (entry.category.toLowerCase().includes(cleanQuery)) return true;

        // Parent building match
        if (
          entry.parentBuilding &&
          entry.parentBuilding.name.toLowerCase().includes(cleanQuery)
        )
          return true;

        // Description match
        if (entry.item.description.toLowerCase().includes(cleanQuery))
          return true;

        return false;
      })
      .slice(0, 10); // Limit to top 10 results for fast rendering
  }, [allSearchableItems, query]);

  // Handle keyboard navigation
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
    setQuery(item.name);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleClear = () => {
    setQuery('');
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  // Close dropdown when clicking outside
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
    <div className="search-box-wrapper">
      <div className="search-icon-left" aria-hidden="true">
        <Search size={18} />
      </div>

      <input
        ref={inputRef}
        type="search"
        id="campus-search-input"
        className="search-input-box"
        placeholder="Search rooms, buildings, labs, amenities..."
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
        aria-label="Search campus destination"
        aria-expanded={isOpen}
        aria-controls="campus-search-results"
        autoComplete="off"
        spellCheck="false"
      />

      {query && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClear}
          aria-label="Clear search input"
          id="btn-clear-search"
        >
          <X size={16} />
        </button>
      )}

      {/* Autocomplete Results Panel */}
      {isOpen && query.trim().length > 0 && (
        <div
          ref={listRef}
          id="campus-search-results"
          className="search-results-panel"
          role="listbox"
        >
          {filteredResults.length === 0 ? (
            <div className="search-empty-state">
              No campus destinations found matching &quot;{query}&quot;.
              <div style={{ fontSize: '11px', marginTop: '4px', opacity: 0.7 }}>
                Try searching &quot;Principal&quot;, &quot;CSE&quot;, &quot;Library&quot;, &quot;Canteen&quot;, or &quot;Parking&quot;.
              </div>
            </div>
          ) : (
            filteredResults.map((result, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isSelected = selectedItem?.id === result.item.id;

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
                  <div className="search-result-icon-box">
                    {result.type === 'building' ? (
                      <BuildingIcon size={18} />
                    ) : (
                      <MapPin size={18} />
                    )}
                  </div>

                  <div className="search-result-info">
                    <div className="search-result-title">{result.name}</div>
                    <div className="search-result-subtitle">
                      {result.parentBuilding ? (
                        <span>
                          Inside {result.parentBuilding.name}
                          {'floor' in result.item && result.item.floor
                            ? ` • ${result.item.floor}`
                            : ''}
                        </span>
                      ) : (
                        <span>
                          {result.type === 'building'
                            ? 'Campus Building'
                            : 'Outdoor Location'}
                        </span>
                      )}
                    </div>
                  </div>

                  {result.verificationStatus === 'verified' && (
                    <span className="search-result-badge verified">Verified</span>
                  )}
                  {result.verificationStatus === 'unverified_room' && (
                    <span className="search-result-badge unverified-room">
                      Indoor Room
                    </span>
                  )}
                  {result.verificationStatus === 'awaiting_coordinates' && (
                    <span className="search-result-badge awaiting">
                      Pending Data
                    </span>
                  )}

                  <ChevronRight size={14} style={{ opacity: 0.4 }} />
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
