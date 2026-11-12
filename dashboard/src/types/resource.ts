export type ResourceStatus = 'Discovered' | 'Evaluating' | 'Useful' | 'Archived';

export const RESOURCE_CATEGORIES = [
  'AI Skills',
  'Plugins & Integrations',
  'GitHub Repositories',
  'Developer Tools',
  'Frameworks & Libraries',
  'Templates',
  'MCP Servers',
  'Other Resources'
] as const;

export type ResourceCategory = typeof RESOURCE_CATEGORIES[number] | string;

export interface ResourceItem {
  id: number;
  name: string;
  url: string;
  category: ResourceCategory;
  description: string;
  tags: string[];
  ecosystemId: number | null;
  status: ResourceStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceFilter {
  search: string;
  category: string; // 'all' or ResourceCategory
  status: string;   // 'all' or ResourceStatus
  ecosystemId: string; // 'all' or number as string
  tag: string;      // 'all' or tag string
  sortBy: 'name-asc' | 'name-desc' | 'date-desc' | 'date-asc';
}

export interface CreateResourcePayload {
  name: string;
  url: string;
  category: ResourceCategory;
  description: string;
  tags: string[];
  ecosystemId: number | null;
  status: ResourceStatus;
  notes?: string;
}

export interface EditResourcePayload extends CreateResourcePayload {
  id: number;
}
