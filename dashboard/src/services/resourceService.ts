import { ResourceItem, CreateResourcePayload, EditResourcePayload, ResourceFilter } from '../types/resource';
import { getFileFromRepo, putFileToRepo, getGitHubSession } from './github';

/**
 * Normalizes and validates resource records.
 */
function normalizeResources(items: any[]): ResourceItem[] {
  if (!Array.isArray(items)) return [];
  return items.map((r, index) => {
    const id = typeof r.id === 'number' ? r.id : index + 1;
    const name = String(r.name || `Resource #${id}`).trim();
    const url = String(r.url || '').trim();
    const category = String(r.category || 'Other Resources').trim();
    const description = String(r.description || '').trim();
    const tags = Array.isArray(r.tags) ? r.tags.map((t: any) => String(t).trim()).filter(Boolean) : [];
    const ecosystemId = typeof r.ecosystemId === 'number' ? r.ecosystemId : null;
    
    // Status normalization
    const rawStatus = (r.status || '').toLowerCase();
    let status: ResourceItem['status'] = 'Discovered';
    if (rawStatus.includes('useful')) status = 'Useful';
    else if (rawStatus.includes('evaluat')) status = 'Evaluating';
    else if (rawStatus.includes('archiv')) status = 'Archived';
    else if (rawStatus.includes('discover')) status = 'Discovered';

    const now = new Date().toISOString();
    const createdAt = r.createdAt || now;
    const updatedAt = r.updatedAt || now;
    const notes = typeof r.notes === 'string' ? r.notes : '';

    return {
      id,
      name,
      url,
      category,
      description,
      tags,
      ecosystemId,
      status,
      notes,
      createdAt,
      updatedAt
    };
  }).sort((a, b) => b.id - a.id); // Newer first by default
}

/**
 * Loads resources list from GitHub source of truth or local/public bundle fallback.
 */
export async function loadInitialResources(): Promise<ResourceItem[]> {
  const timestamp = Date.now();
  const session = getGitHubSession();

  // 1. If connected via backend/token, try fetching fresh from GitHub API
  if (session.authenticated) {
    try {
      const fileData = await getFileFromRepo('data/resources.json');
      if (fileData.content) {
        const parsed = JSON.parse(fileData.content);
        return normalizeResources(parsed);
      }
    } catch (err) {
      console.warn('[Sync] Could not fetch data/resources.json directly from GitHub API, falling back to HTTP:', err);
    }
  }

  // 2. Fallback to public data path with cache-busting
  try {
    const res = await fetch(`./data/resources.json?t=${timestamp}`, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });
    if (res.ok) {
      const data = await res.json();
      return normalizeResources(data);
    }
  } catch (err) {
    console.warn('Could not load ./data/resources.json relative path:', err);
  }

  try {
    const res = await fetch(`/data/resources.json?t=${timestamp}`);
    if (res.ok) {
      const data = await res.json();
      return normalizeResources(data);
    }
  } catch {}

  return [];
}

/**
 * Creates a new resource with an auto-generated numeric ID.
 */
export async function createResource(
  payload: CreateResourcePayload,
  currentResources: ResourceItem[]
): Promise<ResourceItem> {
  const maxId = currentResources.length > 0
    ? Math.max(...currentResources.map(r => r.id))
    : 0;
  const newId = maxId + 1;
  const now = new Date().toISOString();

  const newResource: ResourceItem = {
    id: newId,
    name: payload.name.trim(),
    url: payload.url.trim(),
    category: payload.category.trim() || 'Other Resources',
    description: payload.description.trim(),
    tags: payload.tags.map(t => t.trim()).filter(Boolean),
    ecosystemId: payload.ecosystemId,
    status: payload.status,
    notes: (payload.notes || '').trim(),
    createdAt: now,
    updatedAt: now
  };

  const updatedList = [newResource, ...currentResources].sort((a, b) => b.id - a.id);
  const content = JSON.stringify(updatedList, null, 2);

  await putFileToRepo(
    'data/resources.json',
    content,
    `feat: add resource #${newResource.id} (${newResource.name}) to Resource Library`
  );

  return newResource;
}

/**
 * Updates an existing resource in data/resources.json.
 */
export async function updateResource(
  payload: EditResourcePayload,
  currentResources: ResourceItem[]
): Promise<ResourceItem> {
  const existing = currentResources.find(r => r.id === payload.id);
  if (!existing) {
    throw new Error(`Resource #${payload.id} not found.`);
  }

  const updatedResource: ResourceItem = {
    ...existing,
    name: payload.name.trim(),
    url: payload.url.trim(),
    category: payload.category.trim() || 'Other Resources',
    description: payload.description.trim(),
    tags: payload.tags.map(t => t.trim()).filter(Boolean),
    ecosystemId: payload.ecosystemId,
    status: payload.status,
    notes: (payload.notes || '').trim(),
    updatedAt: new Date().toISOString()
  };

  const updatedList = currentResources.map(r =>
    r.id === payload.id ? updatedResource : r
  );
  const content = JSON.stringify(updatedList, null, 2);

  await putFileToRepo(
    'data/resources.json',
    content,
    `feat: update resource #${updatedResource.id} (${updatedResource.name}) metadata`
  );

  return updatedResource;
}

/**
 * Deletes a resource from data/resources.json.
 */
export async function deleteResource(
  id: number,
  currentResources: ResourceItem[]
): Promise<void> {
  const target = currentResources.find(r => r.id === id);
  const updatedList = currentResources.filter(r => r.id !== id);
  const content = JSON.stringify(updatedList, null, 2);

  await putFileToRepo(
    'data/resources.json',
    content,
    `feat: delete resource #${id}${target ? ` (${target.name})` : ''} from Resource Library`
  );
}

/**
 * Client-side filter and search for resources.
 */
export function filterResources(
  resources: ResourceItem[],
  filter: ResourceFilter
): ResourceItem[] {
  const query = filter.search.trim().toLowerCase();

  return resources.filter(item => {
    // Search match
    if (query) {
      const matchName = item.name.toLowerCase().includes(query);
      const matchDesc = item.description.toLowerCase().includes(query);
      const matchUrl = item.url.toLowerCase().includes(query);
      const matchNotes = (item.notes || '').toLowerCase().includes(query);
      const matchTags = item.tags.some(t => t.toLowerCase().includes(query));
      if (!matchName && !matchDesc && !matchUrl && !matchNotes && !matchTags) {
        return false;
      }
    }

    // Category filter
    if (filter.category && filter.category !== 'all') {
      if (item.category.toLowerCase() !== filter.category.toLowerCase()) {
        return false;
      }
    }

    // Status filter
    if (filter.status && filter.status !== 'all') {
      if (item.status.toLowerCase() !== filter.status.toLowerCase()) {
        return false;
      }
    }

    // Ecosystem filter
    if (filter.ecosystemId && filter.ecosystemId !== 'all') {
      if (filter.ecosystemId === 'none') {
        if (item.ecosystemId !== null) return false;
      } else {
        const ecoNum = parseInt(filter.ecosystemId, 10);
        if (item.ecosystemId !== ecoNum) return false;
      }
    }

    // Tag filter
    if (filter.tag && filter.tag !== 'all') {
      if (!item.tags.some(t => t.toLowerCase() === filter.tag.toLowerCase())) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => {
    switch (filter.sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'date-asc':
        return a.id - b.id;
      case 'date-desc':
      default:
        return b.id - a.id;
    }
  });
}
