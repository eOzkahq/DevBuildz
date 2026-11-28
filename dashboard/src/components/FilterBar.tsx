import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { ProjectFilter, CategoryStats, TagStats, SortOption, Ecosystem, ProjectStatus } from '../types/project';
import { getStatusBadgeStyle } from './ProjectCard';

interface FilterBarProps {
  filter: ProjectFilter;
  categories: CategoryStats[];
  tags: TagStats[];
  ecosystems: Ecosystem[];
  statusStats: Record<ProjectStatus, number>;
  onFilterChange: (updates: Partial<ProjectFilter>) => void;
  onClearFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filter,
  categories,
  tags,
  ecosystems,
  statusStats,
  onFilterChange,
  onClearFilters
}) => {
  const hasActiveFilters =
    Boolean(filter.search.trim()) ||
    filter.category !== 'all' ||
    filter.tag !== 'all' ||
    filter.parent !== 'all' ||
    filter.status !== 'all' ||
    Boolean(filter.pendingOnly);

  const statuses: ProjectStatus[] = ['Planned', 'In Progress', 'On Hold', 'Completed'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
      {/* Search & Select Controls */}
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
          {/* Status Select */}
          <select
            className="select-custom"
            value={filter.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
          >
            <option value="all">All Statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s} ({statusStats[s] || 0})
              </option>
            ))}
          </select>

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
            <option value="all">All Ecosystems</option>
            {ecosystems.map((eco) => (
              <option key={eco.id} value={eco.name}>
                Ecosystem: {eco.name}
              </option>
            ))}
            <option value="independent">Independent Only</option>
          </select>

          {/* Pending Projects Toggle */}
          <button
            type="button"
            className={`btn btn-sm ${filter.pendingOnly ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onFilterChange({ pendingOnly: !filter.pendingOnly })}
            title="Show only unlinked, 0% MVP, or stalled projects"
          >
            <span>Pending Only</span>
          </button>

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

      {/* Compact Status Summary Pills Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
          Status Summary:
        </span>
        {statuses.map((st) => {
          const count = statusStats[st] || 0;
          const style = getStatusBadgeStyle(st);
          const isSelected = filter.status === st;

          return (
            <button
              key={st}
              type="button"
              onClick={() => onFilterChange({ status: isSelected ? 'all' : st })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 600,
                background: isSelected ? style.bg : 'rgba(15, 23, 42, 0.6)',
                color: isSelected ? style.color : '#94a3b8',
                border: `1px solid ${isSelected ? style.border : 'rgba(255, 255, 255, 0.08)'}`,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              title={`Filter projects by status: ${st}`}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: style.dot }} />
              <span>{st}</span>
              <span style={{
                fontFamily: 'monospace',
                fontSize: '0.72rem',
                opacity: 0.85,
                background: 'rgba(0, 0, 0, 0.25)',
                padding: '1px 5px',
                borderRadius: '4px'
              }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
