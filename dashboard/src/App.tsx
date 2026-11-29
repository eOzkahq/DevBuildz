import React, { useState, useEffect, useMemo } from 'react';
import {
  Project,
  ProjectFilter,
  Ecosystem,
  GitHubAuth,
  CreateProjectPayload,
  EditProjectPayload,
  CreateEcosystemPayload,
  EditEcosystemPayload
} from './types/project';
import { ResourceItem } from './types/resource';
import {
  loadInitialProjects,
  loadInitialEcosystems,
  calculateCategories,
  calculateTags,
  calculateStatusStats,
  filterProjects,
  createProject,
  updateProject,
  createEcosystem,
  updateEcosystem,
  deleteEcosystem
} from './services/projectService';
import { loadInitialResources } from './services/resourceService';
import { initGitHubSession, putFileToRepo, clearGitHubSession, getRepoFullName } from './services/github';
import {
  syncProjectsWithGitHubAccount,
  syncSingleProjectWithRepo,
  createKickoffRepoForProject,
  fetchUserRepositories,
  GitHubRepoSummary
} from './services/githubSync';
import { Sidebar, DashboardSection } from './components/Sidebar';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FilterBar } from './components/FilterBar';
import { ProjectGrid } from './components/ProjectGrid';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { CreateProjectModal } from './components/CreateProjectModal';
import { EditProjectModal } from './components/EditProjectModal';
import { EcosystemModal } from './components/EcosystemModal';
import { GitHubConnectModal } from './components/GitHubConnectModal';
import { ResourceLibraryView } from './components/ResourceLibraryView';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<DashboardSection>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [ecosystems, setEcosystems] = useState<Ecosystem[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSyncingAccount, setIsSyncingAccount] = useState<boolean>(false);
  const [syncStatusText, setSyncStatusText] = useState<string | null>(null);
  const [userRepos, setUserRepos] = useState<GitHubRepoSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<ProjectFilter>({
    search: '',
    category: 'all',
    tag: 'all',
    parent: 'all',
    status: 'all',
    sortBy: 'number-asc'
  });

  const [auth, setAuth] = useState<GitHubAuth>({
    token: null,
    username: null,
    authenticated: false,
    repo: getRepoFullName(),
    branch: 'main'
  });

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isAddResourceOpen, setIsAddResourceOpen] = useState<boolean>(false);
  const [isEcosystemOpen, setIsEcosystemOpen] = useState<boolean>(false);
  const [isConnectOpen, setIsConnectOpen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Load fresh projects, ecosystems, and resources with cache-busting
  const fetchAllData = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [projData, ecoData, resData] = await Promise.all([
        loadInitialProjects(),
        loadInitialEcosystems(),
        loadInitialResources()
      ]);
      setProjects(projData);
      setEcosystems(ecoData);
      setResources(resData);
    } catch (err: any) {
      setError(err.message || 'Failed to load catalogue data.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData();

    // Automatically check for saved browser session or local environment
    initGitHubSession().then((session) => {
      if (session.authenticated && session.username) {
        setAuth({
          token: session.token || null,
          username: session.username,
          avatarUrl: session.avatarUrl,
          authenticated: true,
          authMethod: session.authMethod,
          scopes: session.scopes,
          repo: getRepoFullName(),
          branch: 'main'
        });
        if (session.token) {
          fetchUserRepositories(session.token)
            .then(({ repos }) => setUserRepos(repos))
            .catch(() => {});
        }
      }
    });
  }, []);

  // Hash route support for deep linking (#project=6, #create, #ecosystems, #resources)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === '#resources') {
        setActiveSection('resources');
      } else if (hash.match(/#project=\d+/)) {
        setActiveSection('projects');
        const projMatch = hash.match(/#project=(\d+)/);
        if (projMatch && projects.length > 0) {
          const num = parseInt(projMatch[1], 10);
          const found = projects.find((p) => p.number === num);
          if (found) setSelectedProject(found);
        }
      } else if (hash === '#create') {
        setActiveSection('projects');
        setIsCreateOpen(true);
      } else if (hash === '#ecosystems') {
        setActiveSection('projects');
        setIsEcosystemOpen(true);
      } else if (hash === '#projects') {
        setActiveSection('projects');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [projects]);

  // Derived statistics
  const categories = useMemo(() => calculateCategories(projects), [projects]);
  const tags = useMemo(() => calculateTags(projects), [projects]);
  const statusStats = useMemo(() => calculateStatusStats(projects), [projects]);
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
      status: 'all',
      pendingOnly: false,
      sortBy: 'number-asc'
    });
  };

  const handleSyncGitHubAccount = async () => {
    if (!auth.token || isSyncingAccount) return;
    setIsSyncingAccount(true);
    setSyncStatusText('Scanning...');
    try {
      const result = await syncProjectsWithGitHubAccount(projects, auth.token, (msg) => {
        setSyncStatusText(msg);
      });
      setProjects(result.updatedProjects);
      setUserRepos(result.repos);
      if (selectedProject) {
        const refreshed = result.updatedProjects.find((p) => p.number === selectedProject.number);
        if (refreshed) setSelectedProject(refreshed);
      }

      // Persist updated projects.json back to GitHub catalog (best-effort)
      const jsonContent = JSON.stringify(result.updatedProjects, null, 2);
      try {
        await putFileToRepo(
          'data/projects.json',
          jsonContent,
          `chore(sync): sync phase-wise MVP progress (${result.syncedCount} linked, ${result.matchedCount} matched)`
        );
        await putFileToRepo(
          'dashboard/public/data/projects.json',
          jsonContent,
          `chore(sync): update public projects.json MVP progress`
        );
      } catch (persistErr) {
        console.warn('[Sync] Updated in memory, but could not commit projects.json:', persistErr);
      }

      setSyncStatusText(`Synced ${result.syncedCount} repos`);
      setTimeout(() => setSyncStatusText(null), 4000);
    } catch (err: any) {
      console.error('[Sync] Account sync failed:', err);
      setSyncStatusText(err.message || 'Sync failed');
      setTimeout(() => setSyncStatusText(null), 5000);
    } finally {
      setIsSyncingAccount(false);
    }
  };

  const handleSyncSingleProject = async (project: Project) => {
    if (!auth.token || !project.linkedRepo) return;
    const synced = await syncSingleProjectWithRepo(project, auth.token, project.linkedRepo);
    const updatedList = projects.map((p) => (p.number === synced.number ? synced : p));
    setProjects(updatedList);
    setSelectedProject(synced);
    try {
      const jsonContent = JSON.stringify(updatedList, null, 2);
      await putFileToRepo(
        'data/projects.json',
        jsonContent,
        `chore(sync): sync #${synced.number} (${synced.linkedRepo})`
      );
      await putFileToRepo(
        'dashboard/public/data/projects.json',
        jsonContent,
        `chore(sync): update public projects.json`
      );
    } catch (persistErr) {
      console.warn('[Sync] Updated in memory, but could not commit projects.json:', persistErr);
    }
  };

  const handleKickoffRepo = async (project: Project) => {
    if (!auth.token) {
      throw new Error('Connect with GitHub OAuth or PAT first to create a repository.');
    }
    const { linkedRepo, repoUrl, phases } = await createKickoffRepoForProject(auth.token, project);
    const updated = await updateProject(
      {
        number: project.number,
        name: project.name,
        category: project.category,
        tags: project.tags,
        parent: project.parent,
        status: 'In Progress',
        progress: 0,
        mvpProgress: 0,
        linkedRepo,
        repoUrl,
        phases,
        lastSyncedAt: new Date().toISOString(),
        lastCommitAt: new Date().toISOString(),
        description: project.description,
        readme: project.readme
      },
      projects
    );
    setProjects((prev) => prev.map((p) => (p.number === updated.project.number ? updated.project : p)));
    setSelectedProject(updated.project);
  };

  const handleTagClick = (tag: string) => {
    setFilter((prev) => ({
      ...prev,
      tag: prev.tag.toLowerCase() === tag.toLowerCase() ? 'all' : tag
    }));
  };

  // Immediate state update & repository re-sync on Create
  const handleCreateSubmit = async (payload: CreateProjectPayload) => {
    const { project } = await createProject(payload, projects);
    setProjects((prev) => [...prev, project].sort((a, b) => a.number - b.number));
    setSelectedProject(project);
    fetchAllData(true);
  };

  // Immediate state update & repository re-sync on Edit
  const handleEditSubmit = async (payload: EditProjectPayload) => {
    let finalPayload = payload;
    if (payload.linkedRepo && auth.token) {
      const existing = projects.find((p) => p.number === payload.number);
      if (existing) {
        try {
          const synced = await syncSingleProjectWithRepo(
            { ...existing, ...payload, linkedRepo: payload.linkedRepo },
            auth.token,
            payload.linkedRepo
          );
          finalPayload = {
            ...payload,
            repoUrl: synced.repoUrl,
            readme: synced.readme || payload.readme,
            phases: synced.phases,
            mvpProgress: synced.mvpProgress,
            progress: synced.progress,
            status: synced.status,
            lastSyncedAt: synced.lastSyncedAt,
            lastCommitAt: synced.lastCommitAt
          };
        } catch (syncErr) {
          console.warn('[Edit] Could not auto-sync linked repo:', syncErr);
        }
      }
    }
    const { project } = await updateProject(finalPayload, projects);
    setProjects((prev) => prev.map((p) => (p.number === project.number ? project : p)).sort((a, b) => a.number - b.number));
    setSelectedProject(project);
    fetchAllData(true);
  };

  const handleCreateEcosystem = async (payload: CreateEcosystemPayload) => {
    const { ecosystem } = await createEcosystem(payload, ecosystems);
    setEcosystems((prev) => [...prev, ecosystem].sort((a, b) => a.id - b.id));
    fetchAllData(true);
  };

  const handleUpdateEcosystem = async (payload: EditEcosystemPayload) => {
    const { ecosystem, updatedProjects } = await updateEcosystem(payload, ecosystems, projects);
    setEcosystems((prev) => prev.map((e) => (e.id === ecosystem.id ? ecosystem : e)).sort((a, b) => a.id - b.id));
    setProjects(updatedProjects);
    fetchAllData(true);
  };

  const handleDeleteEcosystem = async (id: number) => {
    await deleteEcosystem(id, ecosystems, projects);
    setEcosystems((prev) => prev.filter((e) => e.id !== id));
    fetchAllData(true);
  };

  const handleConnectSuccess = (newAuth: GitHubAuth) => {
    setAuth(newAuth);
    fetchAllData(true);
  };

  const handleDisconnect = () => {
    clearGitHubSession();
    setUserRepos([]);
    setAuth({
      token: null,
      username: null,
      authenticated: false,
      repo: getRepoFullName(),
      branch: 'main'
    });
    fetchAllData(true);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar
        projects={projects}
        ecosystems={ecosystems}
        categories={categories}
        tags={tags}
        filter={filter}
        onFilterChange={handleFilterChange}
        onOpenEcosystemModal={() => setIsEcosystemOpen(true)}
        auth={auth}
        onOpenConnectModal={() => setIsConnectOpen(true)}
        onDisconnectGitHub={handleDisconnect}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          window.location.hash = sec === 'resources' ? '#resources' : '#projects';
        }}
        resourceCount={resources.length}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        <Header
          activeSection={activeSection}
          onAddProject={() => setIsCreateOpen(true)}
          onAddResource={() => setIsAddResourceOpen(true)}
          onOpenConnectModal={() => setIsConnectOpen(true)}
          onOpenEcosystemModal={() => setIsEcosystemOpen(true)}
          onRefresh={() => fetchAllData(true)}
          isRefreshing={isRefreshing}
          onSyncAccount={handleSyncGitHubAccount}
          isSyncingAccount={isSyncingAccount}
          syncStatusText={syncStatusText}
          auth={auth}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {activeSection === 'resources' ? (
          /* Resource Library Section (Cohesive with Projects) */
          <ResourceLibraryView
            resources={resources}
            ecosystems={ecosystems}
            onRefresh={() => fetchAllData(true)}
            onUpdateResources={(updated) => setResources(updated)}
            isAddOpen={isAddResourceOpen}
            setIsAddOpen={setIsAddResourceOpen}
          />
        ) : (
          /* Projects Catalogue Section */
          <>
            {/* Overview Stats */}
            <StatsBar
              projects={projects}
              categories={categories}
              tags={tags}
              pendingOnly={filter.pendingOnly}
              onTogglePending={() => handleFilterChange({ pendingOnly: !filter.pendingOnly })}
            />

            {/* Filter & Search Toolbar with Status Summary */}
            <FilterBar
              filter={filter}
              categories={categories}
              tags={tags}
              ecosystems={ecosystems}
              statusStats={statusStats}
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
                  <button className="btn btn-secondary" onClick={() => fetchAllData(false)}>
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
          </>
        )}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onEdit={(proj) => setEditingProject(proj)}
          auth={auth}
          onKickoffRepo={handleKickoffRepo}
          onSyncProject={handleSyncSingleProject}
        />
      )}

      {/* Create Project Modal (with auto-assigned numbering) */}
      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        existingProjects={projects}
        ecosystems={ecosystems}
        availableCategories={availableCategoryNames}
        auth={auth}
        onOpenConnectModal={() => {
          setIsCreateOpen(false);
          setIsConnectOpen(true);
        }}
        onSubmit={handleCreateSubmit}
      />

      {/* Edit Project Modal (with status & progress percentage) */}
      <EditProjectModal
        project={editingProject}
        isOpen={Boolean(editingProject)}
        onClose={() => setEditingProject(null)}
        availableCategories={availableCategoryNames}
        ecosystems={ecosystems}
        auth={auth}
        userRepos={userRepos}
        onOpenConnectModal={() => {
          setEditingProject(null);
          setIsConnectOpen(true);
        }}
        onSubmit={handleEditSubmit}
      />

      {/* Ecosystem Management Modal */}
      <EcosystemModal
        isOpen={isEcosystemOpen}
        onClose={() => setIsEcosystemOpen(false)}
        ecosystems={ecosystems}
        projects={projects}
        auth={auth}
        onCreateEcosystem={handleCreateEcosystem}
        onUpdateEcosystem={handleUpdateEcosystem}
        onDeleteEcosystem={handleDeleteEcosystem}
      />

      {/* GitHub Authentication / Connection Modal */}
      <GitHubConnectModal
        isOpen={isConnectOpen}
        onClose={() => setIsConnectOpen(false)}
        auth={auth}
        onSuccess={handleConnectSuccess}
        onDisconnect={handleDisconnect}
      />
    </div>
  );
};

export default App;
