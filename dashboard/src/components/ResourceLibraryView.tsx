import React, { useState, useMemo } from 'react';
import { ResourceItem, ResourceFilter, ResourceStatus } from '../types/resource';
import { Ecosystem } from '../types/project';
import { ResourceCard } from './ResourceCard';
import { ResourceFilterBar } from './ResourceFilterBar';
import { AddResourceModal } from './AddResourceModal';
import { EditResourceModal } from './EditResourceModal';
import { filterResources, createResource, updateResource, deleteResource } from '../services/resourceService';
import { CreateResourcePayload, EditResourcePayload } from '../types/resource';
import { Bookmark, Plus, BookOpen, Layers, Sparkles, Wrench } from 'lucide-react';

interface ResourceLibraryViewProps {
  resources: ResourceItem[];
  ecosystems: Ecosystem[];
  onRefresh: () => Promise<void>;
  onUpdateResources: (resources: ResourceItem[]) => void;
  isAddOpen: boolean;
  setIsAddOpen: (isOpen: boolean) => void;
}

export const ResourceLibraryView: React.FC<ResourceLibraryViewProps> = ({
  resources,
  ecosystems,
  onRefresh,
  onUpdateResources,
  isAddOpen,
  setIsAddOpen
}) => {
  const [filter, setFilter] = useState<ResourceFilter>({
    search: '',
    category: 'all',
    status: 'all',
    ecosystemId: 'all',
    tag: 'all',
    sortBy: 'date-desc'
  });

  const [editingResource, setEditingResource] = useState<ResourceItem | null>(null);

  // Extract unique tags across all resources
  const allTags = useMemo(() => {
    const set = new Set<string>();
    resources.forEach(r => (r.tags || []).forEach(t => set.add(t)));
    return Array.from(set).sort();
  }, [resources]);

  // Unique categories count
  const uniqueCategoriesCount = useMemo(() => {
    const set = new Set<string>();
    resources.forEach(r => set.add(r.category));
    return set.size;
  }, [resources]);

  // Filtered resources
  const filtered = useMemo(() => {
    return filterResources(resources, filter);
  }, [resources, filter]);

  // Status counts for compact summary
  const statusCounts = useMemo(() => {
    const counts: Record<ResourceStatus, number> = { Discovered: 0, Evaluating: 0, Useful: 0, Archived: 0 };
    resources.forEach(r => {
      if (r.status in counts) {
        counts[r.status as ResourceStatus]++;
      }
    });
    return counts;
  }, [resources]);

  // Handlers
  const handleFilterUpdate = (updates: Partial<ResourceFilter>) => {
    setFilter(prev => ({ ...prev, ...updates }));
  };

  const handleAddSubmit = async (payload: CreateResourcePayload) => {
    const created = await createResource(payload, resources);
    onUpdateResources([created, ...resources]);
    await onRefresh();
  };

  const handleEditSubmit = async (payload: EditResourcePayload) => {
    const updated = await updateResource(payload, resources);
    onUpdateResources(resources.map(r => r.id === updated.id ? updated : r));
    await onRefresh();
  };

  const handleDeleteSubmit = async (id: number) => {
    await deleteResource(id, resources);
    onUpdateResources(resources.filter(r => r.id !== id));
    await onRefresh();
  };

  return (
    <>
      {/* Top Stat Strip matching the Projects StatsBar */}
      <div className="stats-strip" style={{ marginBottom: '4px' }}>
        <div className="stat-card" onClick={() => handleFilterUpdate({ status: 'all', category: 'all' })} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
            <Bookmark size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{resources.length}</div>
            <div className="stat-label">Total Resources</div>
          </div>
        </div>

        <div className="stat-card" onClick={() => handleFilterUpdate({ status: 'Useful' })} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" style={{ background: 'rgba(52, 211, 153, 0.15)', color: '#34d399' }}>
            <Sparkles size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{statusCounts.Useful}</div>
            <div className="stat-label">Useful Tools</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(129, 140, 248, 0.15)', color: '#818cf8' }}>
            <Layers size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{uniqueCategoriesCount}</div>
            <div className="stat-label">Active Categories</div>
          </div>
        </div>

        <div className="stat-card" onClick={() => handleFilterUpdate({ status: 'Evaluating' })} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" style={{ background: 'rgba(251, 191, 36, 0.15)', color: '#fbbf24' }}>
            <Wrench size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{statusCounts.Evaluating}</div>
            <div className="stat-label">In Evaluation</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <ResourceFilterBar
        filter={filter}
        onFilterChange={handleFilterUpdate}
        ecosystems={ecosystems}
        allTags={allTags}
        totalCount={resources.length}
        filteredCount={filtered.length}
        statusStats={statusCounts}
      />

      {/* Resource Cards Grid */}
      <main className="content-area">
        {filtered.length > 0 ? (
          <div className="project-grid">
            {filtered.map(resource => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                ecosystems={ecosystems}
                onEdit={(r) => setEditingResource(r)}
                onDelete={(r) => setEditingResource(r)}
                onTagClick={(tag) => handleFilterUpdate({ tag })}
                onCategoryClick={(cat) => handleFilterUpdate({ category: cat })}
              />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--bg-surface-card)',
              border: '1px dashed var(--border-strong)',
              borderRadius: '14px',
              marginTop: '10px'
            }}
          >
            <BookOpen size={40} color="#64748b" style={{ margin: '0 auto 14px auto', display: 'block' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
              No resources match your filters
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', maxWidth: '420px', margin: '0 auto 16px auto' }}>
              {resources.length === 0
                ? 'Your resource library is empty. Click below to add your first repository, tool, or skill.'
                : 'Try clearing your search query or resetting the category and status filters.'}
            </p>
            {resources.length === 0 ? (
              <button className="btn btn-primary btn-sm" onClick={() => setIsAddOpen(true)}>
                <Plus size={15} />
                <span>Add First Resource</span>
              </button>
            ) : (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleFilterUpdate({ search: '', category: 'all', status: 'all', ecosystemId: 'all', tag: 'all' })}
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </main>

      {/* Add Resource Modal */}
      <AddResourceModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddSubmit}
        ecosystems={ecosystems}
      />

      {/* Edit Resource Modal */}
      <EditResourceModal
        isOpen={Boolean(editingResource)}
        onClose={() => setEditingResource(null)}
        resource={editingResource}
        onSubmit={handleEditSubmit}
        onDelete={handleDeleteSubmit}
        ecosystems={ecosystems}
      />
    </>
  );
};
