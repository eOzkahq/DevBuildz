export interface Project {
  number: number;
  name: string;
  folder: string;
  category: string;
  status: string;
  parent: string | null;
  description: string;
  tags: string[];
  readme: string;
}

export type SortOption = 'number-asc' | 'number-desc' | 'name-asc' | 'name-desc';

export interface ProjectFilter {
  search: string;
  category: string;
  tag: string;
  parent: string;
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

export interface GitHubAuth {
  token: string | null;
  username: string | null;
  authenticated: boolean;
  avatarUrl?: string;
  repo: string;
  branch: string;
}

export interface CreateProjectPayload {
  name: string;
  number?: number;
  category: string;
  tags: string[];
  parent?: string | null;
  description: string;
  readme?: string;
}

export interface EditProjectPayload {
  number: number;
  name: string;
  category: string;
  tags: string[];
  parent?: string | null;
  description: string;
  readme: string;
}
