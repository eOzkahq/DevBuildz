import React from 'react';
import { ResourceFilter, RESOURCE_CATEGORIES } from '../types/resource';
import { Ecosystem } from '../types/project';
import { Search, RotateCcw } from 'lucide-react';

interface ResourceFilterBarProps {
  filter: ResourceFilter;
  onFilterChange: (updates: Partial<ResourceFilter>) => void;
  ecosystems: Ecosystem[];
  allTags: string[];
  totalCount: number;
  filteredCount: number;
}

export const ResourceFilterBar: React.FC<ResourceFilterBarProps> = ({
  filter,
  onFilterChange,
  ecosystems,
  allTags,
  totalCount,
  filteredCount
}) => {
  const hasActiveFilters = Boolean(
    filter.search ||
    filter.category !== 'all' ||
    filter.status !== 'all' ||
    filter.ecosystemId !== 'all' ||
    filter.tag !== 'all'
  );

  const handleReset = () => {
    onFilterChange({
      search: '',
      category: 'all',
      status: 'all',
      ecosystemId: 'all',
      tag: 'all',
      sortBy: 'date-desc'
    });
  };

  return (
    <div className="filter-bar" style={{ marginBottom: '20px' }}>
      {/* Search Input */}
      <div className="search-box" style={{ flex: '1 1 320px', minWidth: '240px' }}>
        <Search size={16} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search resources by name, description, URL, tags or notes..."
          value={filter.search}
          onChange={(e) => onFilterChange({ search: e.target.value })}
        />
        {filter.search && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onFilterChange({ search: '' })}
            style={{ padding: '2px 8px', fontSize: '0.75rem', color: '#94a3b8' }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Dropdown */}
      <div className="filter-group">
        <label className="filter-label">Category:</label>
        <select
          className="filter-select"
          value={filter.category}
          onChange={(e) => onFilterChange({ category: e.target.value })}
        >
          <option value="all">All Categories</option>
          {RESOURCE_CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Status Dropdown */}
      <div className="filter-group">
        <label className="filter-label">Status:</label>
        <select
          className="filter-select"
          value={filter.status}
          onChange={(e) => onFilterChange({ status: e.target.value })}
        >
          <option value="all">All Statuses</option>
          <option value="Discovered">Discovered</option>
          <option value="Evaluating">Evaluating</option>
          <option value="Useful">Useful</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {/* Ecosystem Dropdown */}
      <div className="filter-group">
        <label className="filter-label">Ecosystem:</label>
        <select
          className="filter-select"
          value={filter.ecosystemId}
          onChange={(e) => onFilterChange({ ecosystemId: e.target.value })}
        >
          <option value="all">All Ecosystems</option>
          <option value="none">Independent Only</option>
          {ecosystems.map(eco => (
            <option key={eco.id} value={eco.id}>{eco.name}</option>
          ))}
        </select>
      </div>

      {/* Tag Dropdown (if tags exist) */}
      {allTags.length > 0 && (
        <div className="filter-group">
          <label className="filter-label">Tag:</label>
          <select
            className="filter-select"
            value={filter.tag}
            onChange={(e) => onFilterChange({ tag: e.target.value })}
          >
            <option value="all">All Tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>#{tag}</option>
            ))}
          </select>
        </div>
      )}

      {/* Sort Option */}
      <div className="filter-group">
        <label className="filter-label">Sort:</label>
        <select
          className="filter-select"
          value={filter.sortBy}
          onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
        </select>
      </div>

      {/* Reset Filter Button */}
      {hasActiveFilters && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleReset}
          style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f87171' }}
          title="Reset all filters"
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      )}

      {/* Results Count Indicator */}
      <div style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
        Showing <strong style={{ color: '#38bdf8', margin: '0 4px' }}>{filteredCount}</strong> of {totalCount}
      </div>
    </div>
  );
};
