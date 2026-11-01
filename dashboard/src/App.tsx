import React, { useState, useEffect, useMemo } from 'react';
import { Project, ProjectFilter, GitHubAuth, CreateProjectPayload, EditProjectPayload } from './types/project';
import {
  loadInitialProjects,
  calculateCategories,
  calculateTags,
  filterProjects,
  createProject,
  updateProject
} from './services/projectService';
import { clearGitHubSession, initGitHubSession } from './services/github';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FilterBar } from './components/FilterBar';
import { ProjectGrid } from './components/ProjectGrid';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { CreateProjectModal } from './components/CreateProjectModal';
import { EditProjectModal } from './components/EditProjectModal';
import { GitHubConnectModal } from './components/GitHubConnectModal';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<ProjectFilter>({
    search: '',
    category: 'all',
    tag: 'all',
    parent: 'all',
    sortBy: 'number-asc'
  });

  const [auth, setAuth] = useState<GitHubAuth>({
    token: null,
    username: null,
    authenticated: false,
    repo: 'Inkesk-Dozing/DevBuildz',
    branch: 'main'
  });

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isConnectOpen, setIsConnectOpen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Load initial projects
  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadInitialProjects();
      setProjects(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load projects catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();

    // Check secure backend environment authentication (.env.local)
    const checkAuth = async () => {
      try {
        const session = await initGitHubSession();
        if (session.authenticated && session.username) {
          setAuth({
            token: null, // Never expose token in React state or frontend code
            username: session.username,
            avatarUrl: session.avatarUrl,
            authenticated: true,
            repo: 'Inkesk-Dozing/DevBuildz',
            branch: 'main'
          });
        }
      } catch {
        // Fallback silently if backend not present (e.g. static GitHub Pages)
      }
    };
    checkAuth();
  }, []);

  // Hash route support for deep linking (#project=6, #create)
  useEffect(() => {
    if (projects.length > 0) {
      const hash = window.location.hash;
      const projMatch = hash.match(/#project=(\d+)/);
      if (projMatch) {
        const num = parseInt(projMatch[1]);
        const found = projects.find((p) => p.number === num);
        if (found) setSelectedProject(found);
      } else if (hash === '#create') {
        setIsCreateOpen(true);
      }
    }
  }, [projects]);

  // Derived statistics
  const categories = useMemo(() => calculateCategories(projects), [projects]);
  const tags = useMemo(() => calculateTags(projects), [projects]);
  const availableCategoryNames = useMemo(() => categories.map(c => c.name), [categories]);

  // Filtered & sorted projects
  const filteredProjects = useMemo(() => filterProjects(projects, filter), [projects, filter]);

  // Handlers
  const handleFilterChange = (updates: Partial<ProjectFilter>) => {
    setFilter((prev) => ({ ...prev, ...updates }));
  };

  const handleClearFilters = () => {
    setFilter({
      search: '',
      category: 'all',
      tag: 'all',
      parent: 'all',
      sortBy: 'number-asc'
    });
  };

  const handleTagClick = (tag: string) => {
    setFilter((prev) => ({
      ...prev,
      tag: prev.tag.toLowerCase() === tag.toLowerCase() ? 'all' : tag
    }));
  };

  const handleCreateSubmit = async (payload: CreateProjectPayload) => {
    const { project } = await createProject(payload, projects);
    setProjects((prev) => [...prev, project].sort((a, b) => a.number - b.number));
  };

  const handleEditSubmit = async (payload: EditProjectPayload) => {
    const { project } = await updateProject(payload, projects);
    setProjects((prev) =>
      prev.map((p) => (p.number === project.number ? project : p)).sort((a, b) => a.number - b.number)
    );
    if (selectedProject?.number === project.number) {
      setSelectedProject(project);
    }
  };

  const handleConnectSuccess = (newAuth: GitHubAuth) => {
    setAuth(newAuth);
  };

  const handleDisconnect = () => {
    clearGitHubSession();
    setAuth({
      token: null,
      username: null,
      authenticated: false,
      repo: 'Inkesk-Dozing/DevBuildz',
      branch: 'main'
    });
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar
        projects={projects}
        categories={categories}
        tags={tags}
        filter={filter}
        onFilterChange={handleFilterChange}
        auth={auth}
        onOpenConnectModal={() => setIsConnectOpen(true)}
        onDisconnectGitHub={handleDisconnect}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        <Header
          onAddProject={() => setIsCreateOpen(true)}
          onOpenConnectModal={() => setIsConnectOpen(true)}
          auth={auth}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* Overview Stats */}
        <StatsBar
          projects={projects}
          categories={categories}
          tags={tags}
        />

        {/* Filter & Search Toolbar */}
        <FilterBar
          filter={filter}
          categories={categories}
          tags={tags}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
        />

        {/* Content Area */}
        <main className="content-area">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8' }}>
              <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 16px auto', color: '#38bdf8' }} />
              <p style={{ fontSize: '1rem', fontWeight: 600 }}>Loading DevBuildz Project Catalogue...</p>
            </div>
          ) : error ? (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              padding: '24px',
              textAlign: 'center',
              marginTop: '20px'
            }}>
              <AlertCircle size={36} style={{ color: '#ef4444', margin: '0 auto 12px auto' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>Catalogue Loading Error</h3>
              <p style={{ color: '#fca5a5', marginBottom: '16px' }}>{error}</p>
              <button className="btn btn-secondary" onClick={fetchProjects}>
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <ProjectGrid
              projects={filteredProjects}
              totalCount={projects.length}
              onSelectProject={(proj) => setSelectedProject(proj)}
              onEditProject={(proj) => setEditingProject(proj)}
              onTagClick={handleTagClick}
              onClearFilters={handleClearFilters}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onEdit={(proj) => setEditingProject(proj)}
      />

      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        existingProjects={projects}
        availableCategories={availableCategoryNames}
        auth={auth}
        onOpenConnectModal={() => {
          setIsCreateOpen(false);
          setIsConnectOpen(true);
        }}
        onSubmit={handleCreateSubmit}
      />

      <EditProjectModal
        project={editingProject}
        isOpen={Boolean(editingProject)}
        onClose={() => setEditingProject(null)}
        availableCategories={availableCategoryNames}
        auth={auth}
        onOpenConnectModal={() => {
          setEditingProject(null);
          setIsConnectOpen(true);
        }}
        onSubmit={handleEditSubmit}
      />

      <GitHubConnectModal
        isOpen={isConnectOpen}
        onClose={() => setIsConnectOpen(false)}
        onSuccess={handleConnectSuccess}
      />
    </div>
  );
};
export default App;
