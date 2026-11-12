import React from 'react';
import { Project, CategoryStats, TagStats, ProjectFilter, GitHubAuth, Ecosystem } from '../types/project';
import {
  FolderKanban,
  LayoutGrid,
  Layers,
  Network,
  Github,
  CheckCircle2,
  X,
  Settings,
  LogOut,
  Bookmark
} from 'lucide-react';

export type DashboardSection = 'projects' | 'resources';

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
  onDisconnectGitHub: () => void;
  isOpen: boolean;
  onClose: () => void;
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  resourceCount?: number;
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
  onDisconnectGitHub,
  isOpen,
  onClose,
  activeSection,
  onSelectSection,
  resourceCount = 0
}) => {
  const isOverview = activeSection === 'projects' && !filter.search && filter.category === 'all' && filter.tag === 'all' && filter.parent === 'all' && filter.status === 'all';
  const independentCount = projects.filter(p => !p.parent).length;

  const handleSelectProjects = () => {
    onSelectSection('projects');
    onFilterChange({ category: 'all', tag: 'all', parent: 'all', status: 'all', search: '' });
  };

  const handleSelectResources = () => {
    onSelectSection('resources');
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <a
          href="#projects"
          className="brand-badge"
          onClick={(e) => {
            e.preventDefault();
            handleSelectProjects();
          }}
        >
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
          style={{ display: 'none' }}
          title="Close Sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <div className="sidebar-scroll">
        {/* Main Navigation */}
        <div>
          <div className="sidebar-section-title">Navigation</div>
          
          {/* Projects View Tab */}
          <button
            className={`nav-link ${activeSection === 'projects' && isOverview ? 'active' : ''}`}
            onClick={handleSelectProjects}
            style={{ marginBottom: '4px' }}
          >
            <div className="nav-link-content">
              <LayoutGrid size={17} />
              <span>All Projects</span>
            </div>
            <span className="count-pill">{projects.length}</span>
          </button>

          {/* Resource Library Tab */}
          <button
            className={`nav-link ${activeSection === 'resources' ? 'active' : ''}`}
            onClick={handleSelectResources}
          >
            <div className="nav-link-content">
              <Bookmark size={17} color={activeSection === 'resources' ? '#38bdf8' : undefined} />
              <span>Resource Library</span>
            </div>
            <span className="count-pill">{resourceCount}</span>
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
              const count = projects.filter((p) => (p.parent || '').toLowerCase() === eco.name.toLowerCase()).length;
              const isActive = activeSection === 'projects' && filter.parent.toLowerCase() === eco.name.toLowerCase();
              return (
                <button
                  key={eco.id}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    onSelectSection('projects');
                    onFilterChange({ parent: eco.name, search: '' });
                  }}
                  title={eco.description}
                >
                  <div className="nav-link-content">
                    <Network size={15} style={{ color: isActive ? '#38bdf8' : '#a855f7' }} />
                    <span style={{ fontSize: '0.85rem' }}>{eco.name}</span>
                  </div>
                  <span className="count-pill">{count}</span>
                </button>
              );
            })}

            {/* Independent projects */}
            <button
              className={`nav-link ${activeSection === 'projects' && filter.parent === 'independent' ? 'active' : ''}`}
              onClick={() => {
                onSelectSection('projects');
                onFilterChange({ parent: 'independent', search: '' });
              }}
            >
              <div className="nav-link-content">
                <Layers size={15} />
                <span style={{ fontSize: '0.85rem' }}>Independent</span>
              </div>
              <span className="count-pill">{independentCount}</span>
            </button>
          </div>
        </div>

        {/* Categories Section (Project filtering) */}
        <div>
          <div className="sidebar-section-title">Project Categories</div>
          <div>
            {categories.map((cat) => {
              const isActive = activeSection === 'projects' && filter.category.toLowerCase() === cat.name.toLowerCase();
              return (
                <button
                  key={cat.name}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    onSelectSection('projects');
                    onFilterChange({ category: cat.name, search: '' });
                  }}
                >
                  <div className="nav-link-content">
                    <span className="nav-link-label">{cat.name}</span>
                  </div>
                  <span className="count-pill">{cat.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Popular Tags */}
        <div>
          <div className="sidebar-section-title">Project Tags</div>
          <div className="tag-cloud">
            {tags.slice(0, 16).map((tag) => {
              const isSelected = activeSection === 'projects' && filter.tag.toLowerCase() === tag.name.toLowerCase();
              return (
                <button
                  key={tag.name}
                  className={`tag-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    onSelectSection('projects');
                    onFilterChange({ tag: isSelected ? 'all' : tag.name });
                  }}
                >
                  #{tag.name} ({tag.count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* GitHub Authentication Status & Profile */}
      <div className="sidebar-footer">
        {auth.authenticated ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: '10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              {auth.avatarUrl ? (
                <img
                  src={auth.avatarUrl}
                  alt={auth.username || 'User'}
                  style={{ width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
                />
              ) : (
                <CheckCircle2 size={20} color="#10b981" style={{ flexShrink: 0 }} />
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {auth.username}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#34d399', fontWeight: 600 }}>
                  Connected to GitHub
                </div>
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={onDisconnectGitHub}
              title="Disconnect GitHub Session"
              style={{ padding: '4px', color: '#94a3b8' }}
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button
            className="btn btn-secondary w-full"
            onClick={onOpenConnectModal}
            style={{ justifyContent: 'center', gap: '8px', fontSize: '0.82rem' }}
          >
            <Github size={15} />
            <span>Connect GitHub</span>
          </button>
        )}
      </div>
    </aside>
  );
};
