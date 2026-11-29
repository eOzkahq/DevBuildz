export type ProjectStatus = 'Planned' | 'In Progress' | 'On Hold' | 'Completed';

export interface PhaseTask {
  id: string;
  title: string;
  completed: boolean;
  url?: string;
  source: 'issue' | 'markdown';
  kind?: 'issue' | 'pr';
  number?: number;
  state?: 'open' | 'closed' | 'merged';
  body?: string;
  author?: string;
  labels?: string[];
  createdAt?: string;
  updatedAt?: string;
  linkedPrs?: PhaseTask[];
}

export interface ProjectPhase {
  name: string;
  isMvp: boolean;
  status: 'pending' | 'in_progress' | 'completed';
  progress: number; // 0 - 100
  doneItems: PhaseTask[];
  pendingItems: PhaseTask[];
  pullRequests?: PhaseTask[];
  milestoneNumber?: number;
  url?: string;
}

export interface Project {
  number: number;
  name: string;
  folder: string;
  category: string;
  status: ProjectStatus | string;
  progress?: number; // 0 - 100 percentage
  mvpProgress?: number; // 0 - 100 percentage derived from MVP phases
  linkedRepo?: string; // e.g. "owner/repo"
  repoUrl?: string;
  lastSyncedAt?: string;
  lastCommitAt?: string;
  phases?: ProjectPhase[];
  parent: string | null;
  description: string;
  tags: string[];
  readme: string;
}

export interface Ecosystem {
  id: number;
  name: string;
  description: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
}

export type SortOption = 'number-asc' | 'number-desc' | 'name-asc' | 'name-desc';

export interface ProjectFilter {
  search: string;
  category: string;
  tag: string;
  parent: string;
  status: string; // 'all' | ProjectStatus
  pendingOnly?: boolean;
  sortBy: SortOption;
}

export interface CategoryStats {
  name: string;
  count: number;
}

export interface TagStats {
  name: string;
  count: number;
}

export interface EcosystemStats {
  id: number;
  name: string;
  description: string;
  count: number;
}

export interface StatusStats {
  status: ProjectStatus;
  count: number;
}

export type GitHubAuthMethod = 'oauth' | 'pat' | 'shared';

export interface GitHubAuth {
  token: string | null;
  username: string | null;
  authenticated: boolean;
  authMethod?: GitHubAuthMethod;
  scopes?: string[];
  configured?: boolean;
  avatarUrl?: string;
  repo: string;
  branch: string;
  isBackend?: boolean;
  backendUrl?: string;
  envExists?: boolean;
  setupInstruction?: string;
}

export interface CreateProjectPayload {
  name: string;
  number?: number; // Auto-assigned by system, display-only
  category: string;
  tags: string[];
  parent?: string | null;
  status?: ProjectStatus | string;
  progress?: number;
  mvpProgress?: number;
  linkedRepo?: string;
  repoUrl?: string;
  lastSyncedAt?: string;
  lastCommitAt?: string;
  phases?: ProjectPhase[];
  description: string;
  readme?: string;
}

export interface EditProjectPayload {
  number: number;
  name: string;
  category: string;
  tags: string[];
  parent?: string | null;
  status?: ProjectStatus | string;
  progress?: number;
  mvpProgress?: number;
  linkedRepo?: string;
  repoUrl?: string;
  lastSyncedAt?: string;
  lastCommitAt?: string;
  phases?: ProjectPhase[];
  description: string;
  readme: string;
}

export interface CreateEcosystemPayload {
  name: string;
  description: string;
  icon?: string;
}

export interface EditEcosystemPayload {
  id: number;
  name: string;
  description: string;
  icon?: string;
}
