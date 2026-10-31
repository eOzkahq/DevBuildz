import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { ProjectFilter, CategoryStats, TagStats, SortOption } from '../types/project';

interface FilterBarProps {
  filter: ProjectFilter;
  categories: CategoryStats[];
  tags: TagStats[];
  onFilterChange: (updates: Partial<ProjectFilter>) => void;
  onClearFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filter,
  categories,
  tags,
  onFilterChange,
  onClearFilters
}) => {
  const hasActiveFilters =
    Boolean(filter.search.trim()) ||
    filter.category !== 'all' ||
    filter.tag !== 'all' ||
    filter.parent !== 'all';

  return (
    <div className="filter-toolbar">
      {/* Search Input */}
      <div className="search-box">
        <Search size={16} style={{ color: '#94a3b8' }} />
        <input
          type="text"
          className="search-input"
          placeholder="Search by #number, name, or description..."
          value={filter.search}
          onChange={(e) => onFilterChange({ search: e.target.value })}
        />
        {filter.search && (
          <button
            className="btn btn-ghost btn-sm"
            style={{ padding: '2px', color: '#94a3b8' }}
            onClick={() => onFilterChange({ search: '' })}
            title="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="filter-controls">
        {/* Category Select */}
        <select
          className="select-custom"
          value={filter.category}
          onChange={(e) => onFilterChange({ category: e.target.value })}
        >
          <option value="all">All Categories ({categories.length})</option>
          {categories.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name} ({c.count})
            </option>
          ))}
        </select>

        {/* Tag Select */}
        <select
          className="select-custom"
          value={filter.tag}
          onChange={(e) => onFilterChange({ tag: e.target.value })}
        >
          <option value="all">All Tags ({tags.length})</option>
          {tags.map((t) => (
            <option key={t.name} value={t.name}>
              #{t.name} ({t.count})
            </option>
          ))}
        </select>

        {/* Parent Ecosystem Select */}
        <select
          className="select-custom"
          value={filter.parent}
          onChange={(e) => onFilterChange({ parent: e.target.value })}
        >
          <option value="all">All Relationships</option>
          <option value="VIBHU">Parent: VIBHU</option>
          <option value="Zenoska">Parent: Zenoska</option>
          <option value="CodeAtlas">Parent: CodeAtlas</option>
          <option value="independent">Independent Only</option>
        </select>

        {/* Sort Select */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <SlidersHorizontal size={15} style={{ color: '#94a3b8' }} />
          <select
            className="select-custom"
            value={filter.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as SortOption })}
          >
            <option value="number-asc">Sort: # Low → High</option>
            <option value="number-desc">Sort: # High → Low</option>
            <option value="name-asc">Sort: Name A → Z</option>
            <option value="name-desc">Sort: Name Z → A</option>
          </select>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button className="btn btn-ghost btn-sm" onClick={onClearFilters}>
            <X size={14} />
            <span>Clear filters</span>
          </button>
        )}
      </div>
    </div>
  );
};
