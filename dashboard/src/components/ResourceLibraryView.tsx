import React, { useState, useMemo } from 'react';
import { ResourceItem, ResourceFilter } from '../types/resource';
import { Ecosystem } from '../types/project';
import { ResourceCard } from './ResourceCard';
import { ResourceFilterBar } from './ResourceFilterBar';
import { AddResourceModal } from './AddResourceModal';
import { EditResourceModal } from './EditResourceModal';
import { filterResources, createResource, updateResource, deleteResource } from '../services/resourceService';
import { CreateResourcePayload, EditResourcePayload } from '../types/resource';
import { Bookmark, Plus, BookOpen } from 'lucide-react';

interface ResourceLibraryViewProps {
  resources: ResourceItem[];
  ecosystems: Ecosystem[];
  onRefresh: () => Promise<void>;
  onUpdateResources: (resources: ResourceItem[]) => void;
}

export const ResourceLibraryView: React.FC<ResourceLibraryViewProps> = ({
  resources,
  ecosystems,
  onRefresh,
  onUpdateResources
}) => {
  const [filter, setFilter] = useState<ResourceFilter>({
    search: '',
    category: 'all',
    status: 'all',
    ecosystemId: 'all',
    tag: 'all',
    sortBy: 'date-desc'
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceItem | null>(null);

  // Extract unique tags across all resources
  const allTags = useMemo(() => {
    const set = new Set<string>();
    resources.forEach(r => (r.tags || []).forEach(t => set.add(t)));
    return Array.from(set).sort();
  }, [resources]);

  // Filtered resources
  const filtered = useMemo(() => {
    return filterResources(resources, filter);
  }, [resources, filter]);

  // Status counts for compact summary
  const statusCounts = useMemo(() => {
    const counts = { Discovered: 0, Evaluating: 0, Useful: 0, Archived: 0 };
    resources.forEach(r => {
      if (r.status in counts) {
        counts[r.status as keyof typeof counts]++;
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
    <div className="main-content" style={{ padding: '24px 32px' }}>
      {/* Section Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div className="brand-icon" style={{ width: '36px', height: '36px' }}>
              <Bookmark size={20} color="#fff" />
            </div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: '#f8fafc' }}>
              Resource Library
            </h1>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#94a3b8' }}>
            Curated repositories, AI skills, plugins, frameworks, and developer tools for research & development.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsAddOpen(true)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          <span>Add Resource</span>
        </button>
      </div>

      {/* Stats Summary Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
          marginBottom: '24px'
        }}
      >
        <div className="stats-card" onClick={() => handleFilterUpdate({ status: 'all' })} style={{ cursor: 'pointer' }}>
          <div className="stats-label">Total Resources</div>
          <div className="stats-value" style={{ color: '#38bdf8' }}>{resources.length}</div>
        </div>
        <div className="stats-card" onClick={() => handleFilterUpdate({ status: 'Useful' })} style={{ cursor: 'pointer' }}>
          <div className="stats-label">Useful</div>
          <div className="stats-value" style={{ color: '#34d399' }}>{statusCounts.Useful}</div>
        </div>
        <div className="stats-card" onClick={() => handleFilterUpdate({ status: 'Evaluating' })} style={{ cursor: 'pointer' }}>
          <div className="stats-label">Evaluating</div>
          <div className="stats-value" style={{ color: '#fbbf24' }}>{statusCounts.Evaluating}</div>
        </div>
        <div className="stats-card" onClick={() => handleFilterUpdate({ status: 'Discovered' })} style={{ cursor: 'pointer' }}>
          <div className="stats-label">Discovered</div>
          <div className="stats-value" style={{ color: '#0ea5e9' }}>{statusCounts.Discovered}</div>
        </div>
        <div className="stats-card" onClick={() => handleFilterUpdate({ status: 'Archived' })} style={{ cursor: 'pointer' }}>
          <div className="stats-label">Archived</div>
          <div className="stats-value" style={{ color: '#94a3b8' }}>{statusCounts.Archived}</div>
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
      />

      {/* Resource Cards Grid */}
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
            background: 'rgba(15, 23, 42, 0.4)',
            border: '1px dashed rgba(51, 65, 85, 0.6)',
            borderRadius: '14px',
            marginTop: '20px'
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
    </div>
  );
};
