import React from 'react';
import { ResourceFilter, RESOURCE_CATEGORIES, ResourceStatus } from '../types/resource';
import { Ecosystem } from '../types/project';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { getResourceStatusStyle } from './ResourceCard';

interface ResourceFilterBarProps {
  filter: ResourceFilter;
  onFilterChange: (updates: Partial<ResourceFilter>) => void;
  ecosystems: Ecosystem[];
  allTags: string[];
  totalCount: number;
  filteredCount: number;
  statusStats?: Record<ResourceStatus, number>;
}

export const ResourceFilterBar: React.FC<ResourceFilterBarProps> = ({
  filter,
  onFilterChange,
  ecosystems,
  allTags,
  totalCount,
  filteredCount,
  statusStats
}) => {
  const hasActiveFilters = Boolean(
    filter.search ||
    filter.category !== 'all' ||
    filter.status !== 'all' ||
    filter.ecosystemId !== 'all' ||
    filter.tag !== 'all'
  );

  const statuses: ResourceStatus[] = ['Useful', 'Evaluating', 'Discovered', 'Archived'];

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
      {/* Search & Filter Toolbar */}
      <div className="filter-toolbar">
        {/* Search Box */}
        <div className="search-box">
          <Search size={16} style={{ color: '#94a3b8' }} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, description, URL, tags, notes..."
            value={filter.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
          />
          {filter.search && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '2px', color: '#94a3b8' }}
              onClick={() => onFilterChange({ search: '' })}
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter Controls Group */}
        <div className="filter-controls">
          {/* Status Select */}
          <select
            className="select-custom"
            value={filter.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
          >
            <option value="all">All Statuses</option>
            {statuses.map(s => (
              <option key={s} value={s}>
                {s} {statusStats && statusStats[s] !== undefined ? `(${statusStats[s]})` : ''}
              </option>
            ))}
          </select>

          {/* Category Select */}
          <select
            className="select-custom"
            value={filter.category}
            onChange={(e) => onFilterChange({ category: e.target.value })}
          >
            <option value="all">All Categories</option>
            {RESOURCE_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Ecosystem Select */}
          <select
            className="select-custom"
            value={filter.ecosystemId}
            onChange={(e) => onFilterChange({ ecosystemId: e.target.value })}
          >
            <option value="all">All Ecosystems</option>
            <option value="none">Independent Only</option>
            {ecosystems.map(eco => (
              <option key={eco.id} value={eco.id}>Ecosystem: {eco.name}</option>
            ))}
          </select>

          {/* Tag Select */}
          {allTags.length > 0 && (
            <select
              className="select-custom"
              value={filter.tag}
              onChange={(e) => onFilterChange({ tag: e.target.value })}
            >
              <option value="all">All Tags ({allTags.length})</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>#{tag}</option>
              ))}
            </select>
          )}

          {/* Sort Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <SlidersHorizontal size={15} style={{ color: '#94a3b8' }} />
            <select
              className="select-custom"
              value={filter.sortBy}
              onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="name-asc">Name A → Z</option>
              <option value="name-desc">Name Z → A</option>
            </select>
          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button className="btn btn-ghost btn-sm" onClick={handleReset}>
              <X size={14} />
              <span>Clear filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-bar: Status Pill Badges & Live Match Counter */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '0 32px',
          fontSize: '0.82rem'
        }}
      >
        {/* Status Quick-Filter Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Status:
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onFilterChange({ status: 'all' })}
            style={{
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '0.75rem',
              fontWeight: 600,
              background: filter.status === 'all' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              color: filter.status === 'all' ? '#38bdf8' : '#94a3b8',
              border: `1px solid ${filter.status === 'all' ? 'rgba(56, 189, 248, 0.3)' : 'transparent'}`
            }}
          >
            All ({totalCount})
          </button>
          {statuses.map(st => {
            const style = getResourceStatusStyle(st);
            const count = statusStats ? statusStats[st] || 0 : 0;
            const isSelected = filter.status === st;
            return (
              <button
                key={st}
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onFilterChange({ status: isSelected ? 'all' : st })}
                style={{
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  background: isSelected ? style.bg : 'rgba(255, 255, 255, 0.04)',
                  color: isSelected ? style.color : '#94a3b8',
                  border: `1px solid ${isSelected ? style.border : 'transparent'}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: style.dot
                  }}
                />
                {st} ({count})
              </button>
            );
          })}
        </div>

        {/* Live Match Counter */}
        <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
          Showing <strong style={{ color: '#38bdf8' }}>{filteredCount}</strong> of {totalCount} resources
        </div>
      </div>
    </div>
  );
};
