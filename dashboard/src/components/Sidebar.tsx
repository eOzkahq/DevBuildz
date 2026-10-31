import React from 'react';
import { Project, CategoryStats, TagStats, ProjectFilter, GitHubAuth } from '../types/project';
import {
  FolderKanban,
  LayoutGrid,
  Layers,
  Tags,
  Network,
  Github,
  CheckCircle2,
  X
} from 'lucide-react';

interface SidebarProps {
  projects: Project[];
  categories: CategoryStats[];
  tags: TagStats[];
  filter: ProjectFilter;
  onFilterChange: (updates: Partial<ProjectFilter>) => void;
  auth: GitHubAuth;
  onOpenConnectModal: () => void;
  onDisconnectGitHub: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  projects,
  categories,
  tags,
  filter,
  onFilterChange,
  auth,
  onOpenConnectModal,
  onDisconnectGitHub,
  isOpen,
  onClose
}) => {
  const isOverview = !filter.search && filter.category === 'all' && filter.tag === 'all' && filter.parent === 'all';
  const vibhuCount = projects.filter(p => p.parent === 'VIBHU').length;
  const zenoskaCount = projects.filter(p => p.parent === 'Zenoska').length;
  const codeatlasCount = projects.filter(p => p.parent === 'CodeAtlas').length;

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <a href="#overview" className="brand-badge" onClick={() => onFilterChange({ category: 'all', tag: 'all', parent: 'all', search: '' })}>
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
          style={{ display: 'none' }} // Visible on mobile via CSS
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
            onClick={() => onFilterChange({ category: 'all', tag: 'all', parent: 'all', search: '' })}
          >
            <div className="nav-link-content">
              <LayoutGrid size={17} />
              <span>All Projects</span>
            </div>
            <span className="count-pill">{projects.length}</span>
          </button>
        </div>

        {/* Parent Ecosystems */}
        <div>
          <div className="sidebar-section-title">Ecosystems</div>
          <button
            className={`nav-link ${filter.parent === 'VIBHU' ? 'active' : ''}`}
            onClick={() => onFilterChange({ parent: filter.parent === 'VIBHU' ? 'all' : 'VIBHU' })}
          >
            <div className="nav-link-content">
              <Network size={16} />
              <span>VIBHU</span>
            </div>
            <span className="count-pill">{vibhuCount}</span>
          </button>
          <button
            className={`nav-link ${filter.parent === 'Zenoska' ? 'active' : ''}`}
            onClick={() => onFilterChange({ parent: filter.parent === 'Zenoska' ? 'all' : 'Zenoska' })}
          >
            <div className="nav-link-content">
              <Network size={16} />
              <span>Zenoska</span>
            </div>
            <span className="count-pill">{zenoskaCount}</span>
          </button>
          <button
            className={`nav-link ${filter.parent === 'CodeAtlas' ? 'active' : ''}`}
            onClick={() => onFilterChange({ parent: filter.parent === 'CodeAtlas' ? 'all' : 'CodeAtlas' })}
          >
            <div className="nav-link-content">
              <Network size={16} />
              <span>CodeAtlas</span>
            </div>
            <span className="count-pill">{codeatlasCount}</span>
          </button>
        </div>

        {/* Categories */}
        <div>
          <div className="sidebar-section-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={13} />
              Categories ({categories.length})
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {categories.slice(0, 10).map((cat) => {
              const active = filter.category.toLowerCase() === cat.name.toLowerCase();
              return (
                <button
                  key={cat.name}
                  className={`nav-link ${active ? 'active' : ''}`}
                  onClick={() => onFilterChange({ category: active ? 'all' : cat.name })}
                >
                  <div className="nav-link-content" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: '0.84rem' }}>{cat.name}</span>
                  </div>
                  <span className="count-pill">{cat.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tags */}
        <div>
          <div className="sidebar-section-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Tags size={13} />
              Popular Tags
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '0 6px' }}>
            {tags.slice(0, 14).map((t) => {
              const active = filter.tag.toLowerCase() === t.name.toLowerCase();
              return (
                <button
                  key={t.name}
                  className="tag-chip"
                  style={{
                    cursor: 'pointer',
                    background: active ? 'rgba(56, 189, 248, 0.25)' : undefined,
                    color: active ? '#38bdf8' : undefined,
                    borderColor: active ? '#38bdf8' : undefined
                  }}
                  onClick={() => onFilterChange({ tag: active ? 'all' : t.name })}
                >
                  #{t.name} ({t.count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* GitHub Authentication Box */}
      <div className="sidebar-footer">
        {auth.authenticated ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#34d399',
                boxShadow: '0 0 8px #34d399'
              }} />
              <CheckCircle2 size={15} style={{ color: '#34d399' }} />
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f8fafc' }}>
                Connected as @{auth.username}
              </span>
            </div>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
              Write access active (In-memory token)
            </span>
            <button
              className="btn btn-secondary btn-sm"
              onClick={onDisconnectGitHub}
              style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
            >
              Disconnect
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={onOpenConnectModal}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Github size={15} />
              Connect GitHub
            </button>
            <span style={{ fontSize: '0.72rem', color: '#64748b', textAlign: 'center' }}>
              Read-only mode. Connect token to create/edit projects.
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
