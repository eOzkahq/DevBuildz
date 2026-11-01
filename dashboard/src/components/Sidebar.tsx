import React from 'react';
import { Project, CategoryStats, TagStats, ProjectFilter, GitHubAuth, Ecosystem } from '../types/project';
import {
  FolderKanban,
  LayoutGrid,
  Layers,
  Network,
  CheckCircle2,
  X,
  Settings
} from 'lucide-react';

interface SidebarProps {
  projects: Project[];
  ecosystems: Ecosystem[];
  categories: CategoryStats[];
  tags: TagStats[];
  filter: ProjectFilter;
  onFilterChange: (updates: Partial<ProjectFilter>) => void;
  onOpenEcosystemModal: () => void;
  auth: GitHubAuth;
  onOpenConnectModal: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  projects,
  ecosystems,
  categories,
  tags,
  filter,
  onFilterChange,
  onOpenEcosystemModal,
  auth,
  onOpenConnectModal,
  isOpen,
  onClose
}) => {
  const isOverview = !filter.search && filter.category === 'all' && filter.tag === 'all' && filter.parent === 'all' && filter.status === 'all';
  const independentCount = projects.filter(p => !p.parent).length;

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <a href="#overview" className="brand-badge" onClick={() => onFilterChange({ category: 'all', tag: 'all', parent: 'all', status: 'all', search: '' })}>
          <div className="brand-icon">
            <FolderKanban size={20} color="#ffffff" />
          </div>
          <div>
            <div className="brand-name">DevBuildz</div>
            <span className="brand-tag">Dashboard</span>
          </div>
        </a>
        <button
          className="btn btn-ghost btn-sm md:hidden"
          onClick={onClose}
          style={{ display: 'none' }} // Handled via CSS media query
          title="Close Sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <div className="sidebar-scroll">
        {/* Navigation */}
        <div>
          <div className="sidebar-section-title">Navigation</div>
          <button
            className={`nav-link ${isOverview ? 'active' : ''}`}
            onClick={() => onFilterChange({ category: 'all', tag: 'all', parent: 'all', status: 'all', search: '' })}
          >
            <div className="nav-link-content">
              <LayoutGrid size={17} />
              <span>All Projects</span>
            </div>
            <span className="count-pill">{projects.length}</span>
          </button>
        </div>

        {/* Dynamic Ecosystems Section */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: '8px' }}>
            <div className="sidebar-section-title" style={{ margin: 0 }}>Ecosystems</div>
            <button
              className="btn btn-ghost btn-sm"
              style={{ padding: '2px 6px', fontSize: '0.72rem', color: '#38bdf8' }}
              onClick={onOpenEcosystemModal}
              title="Manage Ecosystems (Create, Edit, Delete)"
            >
              <Settings size={12} style={{ marginRight: '3px' }} />
              Manage
            </button>
          </div>

          <div style={{ marginTop: '6px' }}>
            {ecosystems.map((eco) => {
              const count = projects.filter(
                p => (p.parent || '').toLowerCase() === eco.name.toLowerCase()
              ).length;
              const isActive = (filter.parent || '').toLowerCase() === eco.name.toLowerCase();

              return (
                <button
                  key={eco.id}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => onFilterChange({ parent: isActive ? 'all' : eco.name })}
                >
                  <div className="nav-link-content">
                    <Network size={16} />
                    <span title={eco.description}>{eco.name}</span>
                  </div>
                  <span className="count-pill">{count}</span>
                </button>
              );
            })}

            <button
              className={`nav-link ${filter.parent === 'independent' ? 'active' : ''}`}
              onClick={() => onFilterChange({ parent: filter.parent === 'independent' ? 'all' : 'independent' })}
            >
              <div className="nav-link-content">
                <Network size={16} style={{ opacity: 0.5 }} />
                <span>Independent</span>
              </div>
              <span className="count-pill">{independentCount}</span>
            </button>
          </div>
        </div>

        {/* Categories */}
        <div>
          <div className="sidebar-section-title">Categories ({categories.length})</div>
          {categories.slice(0, 10).map((cat) => {
            const isActive = filter.category.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.name}
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => onFilterChange({ category: isActive ? 'all' : cat.name })}
              >
                <div className="nav-link-content">
                  <Layers size={15} />
                  <span title={cat.name}>{cat.name}</span>
                </div>
                <span className="count-pill">{cat.count}</span>
              </button>
            );
          })}
        </div>

        {/* Popular Tags */}
        <div>
          <div className="sidebar-section-title">Tags ({tags.length})</div>
          <div className="tag-list" style={{ padding: '0 8px' }}>
            {tags.slice(0, 18).map((tag) => {
              const isActive = filter.tag.toLowerCase() === tag.name.toLowerCase();
              return (
                <span
                  key={tag.name}
                  className="tag-chip"
                  style={{
                    cursor: 'pointer',
                    background: isActive ? 'rgba(56, 189, 248, 0.25)' : undefined,
                    borderColor: isActive ? '#38bdf8' : undefined,
                    color: isActive ? '#38bdf8' : undefined
                  }}
                  onClick={() => onFilterChange({ tag: isActive ? 'all' : tag.name })}
                >
                  #{tag.name} ({tag.count})
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* GitHub Authentication Status Footer */}
      <div className="sidebar-footer">
        {auth.authenticated ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {auth.avatarUrl ? (
                <img
                  src={auth.avatarUrl}
                  alt={auth.username || 'User'}
                  style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid #10b981' }}
                />
              ) : (
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'rgba(16, 185, 129, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10b981'
                }}>
                  <CheckCircle2 size={16} />
                </div>
              )}
              <div style={{ overflow: 'hidden' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f1f5f9', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {auth.username}
                </span>
                <span style={{ fontSize: '0.7rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                  Connected (.env.local)
                </span>
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              style={{ width: '100%', fontSize: '0.75rem', padding: '4px', color: '#94a3b8' }}
              onClick={onOpenConnectModal}
            >
              Connection Details
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f87171' }}>
                Backend Disconnected
              </span>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', fontSize: '0.78rem' }}
              onClick={onOpenConnectModal}
            >
              <Settings size={14} />
              <span>Backend Connection</span>
            </button>
            <span style={{ fontSize: '0.7rem', color: '#64748b', textAlign: 'center' }}>
              Requires running local backend server
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
