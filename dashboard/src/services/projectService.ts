import {
  Project,
  ProjectStatus,
  ProjectFilter,
  CategoryStats,
  TagStats,
  Ecosystem,
  EcosystemStats,
  CreateProjectPayload,
  EditProjectPayload,
  CreateEcosystemPayload,
  EditEcosystemPayload
} from '../types/project';
import {
  persistNewProjectToGitHub,
  persistProjectUpdateToGitHub,
  persistProjectDeletionToGitHub,
  persistNewEcosystemToGitHub,
  persistEcosystemUpdateToGitHub,
  persistEcosystemDeletionToGitHub,
  getFileFromRepo,
  getGitHubSession
} from './github';
import { computeMvpProgress } from './mvpParser';
import { syncSingleProjectFromRepo } from './githubSync';

/**
 * Loads projects catalogue.
 * Cache-busting headers and timestamps ensure changes on GitHub or local disk are never masked by stale caches.
 */
export async function loadInitialProjects(): Promise<Project[]> {
  const timestamp = Date.now();

  // Fetch fresh source of truth from central repo (via backend, GitHub API, or raw.githubusercontent.com)
  try {
    const fileData = await getFileFromRepo('data/projects.json');
    if (fileData.content) {
      const parsed: Project[] = JSON.parse(fileData.content);
      return normalizeProjects(parsed);
    }
  } catch (ghErr) {
    console.warn('[Sync] Could not fetch data/projects.json directly from GitHub API, falling back to HTTP:', ghErr);
  }

  // Attempt to load from relative public path with cache-busting
  try {
    const response = await fetch(`./data/projects.json?t=${timestamp}`, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });
    if (response.ok) {
      const data: Project[] = await response.json();
      return normalizeProjects(data);
    }
  } catch (err) {
    console.warn('Could not load ./data/projects.json relative path:', err);
  }

  // Fallback to fetch from root /data/projects.json
  try {
    const response = await fetch(`/data/projects.json?t=${timestamp}`, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });
    if (response.ok) {
      const data: Project[] = await response.json();
      return normalizeProjects(data);
    }
  } catch (err) {
    console.warn('Could not load /data/projects.json:', err);
  }

  return [];
}

/**
 * Normalizes project statuses and progress to ensure clean rendering.
 */
function normalizeProjects(data: Project[]): Project[] {
  return data.map(p => {
    let status: ProjectStatus = 'Planned';
    const rawStatus = (p.status || '').toLowerCase();
    if (rawStatus === 'in progress' || rawStatus.includes('ongoing') || rawStatus.includes('development') || rawStatus.includes('active')) {
      status = 'In Progress';
    } else if (rawStatus === 'on hold' || rawStatus.includes('merged') || rawStatus.includes('clarification') || rawStatus.includes('scope definition') || rawStatus.includes('pending')) {
      status = 'On Hold';
    } else if (rawStatus === 'completed' || rawStatus.includes('done') || rawStatus.includes('finished')) {
      status = 'Completed';
    } else {
      status = 'Planned';
    }

    const mvpProgress = p.phases && p.phases.length > 0
      ? computeMvpProgress(p.phases)
      : p.mvpProgress;

    const progress = typeof p.progress === 'number'
      ? Math.max(0, Math.min(100, Math.round(p.progress)))
      : (typeof mvpProgress === 'number' ? mvpProgress : 0);

    if (p.phases && p.phases.length > 0 && typeof mvpProgress === 'number') {
      if (mvpProgress === 100) status = 'Completed';
      else if (mvpProgress > 0 && status === 'Planned') status = 'In Progress';
    }

    return {
      ...p,
      status,
      progress,
      mvpProgress
    };
  }).sort((a, b) => a.number - b.number);
}

/**
 * Determines whether a project is pending kickoff or stalled (>30 days without commit while MVP < 100%).
 */
export function isProjectPending(project: Project): boolean {
  if (project.status === 'Completed') return false;
  if (!project.linkedRepo) return true;
  const pct = project.mvpProgress ?? project.progress ?? 0;
  if (pct === 0) return true;
  if (project.lastCommitAt && pct < 100) {
    const daysSince = (Date.now() - new Date(project.lastCommitAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince > 30) return true;
  }
  return false;
}

/**
 * Loads ecosystems list with cache-busting.
 */
export async function loadInitialEcosystems(): Promise<Ecosystem[]> {
  const timestamp = Date.now();
  const session = getGitHubSession();

  // If connected via GitHub, fetch fresh from repository
  if (session.authenticated) {
    try {
      const fileData = await getFileFromRepo('data/ecosystems.json');
      if (fileData.content) {
        const parsed: Ecosystem[] = JSON.parse(fileData.content);
        return parsed.sort((a, b) => a.id - b.id);
      }
    } catch {
      // Fallback
    }
  }

  try {
    const response = await fetch(`./data/ecosystems.json?t=${timestamp}`, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });
    if (response.ok) {
      const data: Ecosystem[] = await response.json();
      return data.sort((a, b) => a.id - b.id);
    }
  } catch {
    // ignore
  }

  try {
    const response = await fetch(`/data/ecosystems.json?t=${timestamp}`);
    if (response.ok) {
      const data: Ecosystem[] = await response.json();
      return data.sort((a, b) => a.id - b.id);
    }
  } catch {
    // ignore
  }

  // Built-in default ecosystems if file not present
  return [
    {
      id: 1,
      name: 'VIBHU',
      description: 'Virtual Interactive Boundaryless Human Universe - Spatial and AI operating ecosystem.',
      createdAt: '2026-10-30T00:00:00Z',
      updatedAt: '2026-10-30T00:00:00Z'
    },
    {
      id: 2,
      name: 'Zenoska',
      description: 'Operating systems, hardware interfaces, and unified low-level platforms research initiative.',
      createdAt: '2026-10-30T00:00:00Z',
      updatedAt: '2026-10-30T00:00:00Z'
    },
    {
      id: 3,
      name: 'CodeAtlas',
      description: 'Developer intelligence, codebase architecture mapping, and repository understanding suite.',
      createdAt: '2026-10-30T00:00:00Z',
      updatedAt: '2026-10-30T00:00:00Z'
    }
  ];
}

export function calculateCategories(projects: Project[]): CategoryStats[] {
  const countMap: Record<string, number> = {};
  for (const p of projects) {
    const cat = p.category || 'General';
    countMap[cat] = (countMap[cat] || 0) + 1;
  }
  return Object.entries(countMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function calculateTags(projects: Project[]): TagStats[] {
  const countMap: Record<string, number> = {};
  for (const p of projects) {
    for (const tag of p.tags || []) {
      const clean = tag.trim();
      if (clean) {
        countMap[clean] = (countMap[clean] || 0) + 1;
      }
    }
  }
  return Object.entries(countMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function calculateStatusStats(projects: Project[]): Record<ProjectStatus, number> {
  const counts: Record<ProjectStatus, number> = {
    'Planned': 0,
    'In Progress': 0,
    'On Hold': 0,
    'Completed': 0
  };

  for (const p of projects) {
    const s = p.status as ProjectStatus;
    if (s in counts) {
      counts[s]++;
    } else {
      counts['Planned']++;
    }
  }

  return counts;
}

export function calculateEcosystemStats(ecosystems: Ecosystem[], projects: Project[]): EcosystemStats[] {
  return ecosystems.map(eco => {
    const count = projects.filter(p => (p.parent || '').toLowerCase() === eco.name.toLowerCase()).length;
    return {
      id: eco.id,
      name: eco.name,
      description: eco.description,
      count
    };
  });
}

export function filterProjects(projects: Project[], filter: ProjectFilter): Project[] {
  const searchLower = filter.search.trim().toLowerCase();

  return projects.filter(project => {
    if (filter.pendingOnly && !isProjectPending(project)) {
      return false;
    }

    // Search matching
    if (searchLower) {
      const numMatch = String(project.number).includes(searchLower) || `#${project.number}`.includes(searchLower);
      const nameMatch = project.name.toLowerCase().includes(searchLower);
      const descMatch = (project.description || '').toLowerCase().includes(searchLower);
      const catMatch = (project.category || '').toLowerCase().includes(searchLower);
      const tagMatch = (project.tags || []).some(t => t.toLowerCase().includes(searchLower));
      const folderMatch = project.folder.toLowerCase().includes(searchLower);
      const parentMatch = (project.parent || '').toLowerCase().includes(searchLower);
      const authorMatch = (project.addedBy?.username || '').toLowerCase().includes(searchLower) ||
        (project.addedBy?.devbuildzId || '').toLowerCase().includes(searchLower);
      const repoMatch = (project.linkedRepo || '').toLowerCase().includes(searchLower);
      if (!numMatch && !nameMatch && !descMatch && !catMatch && !tagMatch && !folderMatch && !parentMatch && !authorMatch && !repoMatch) {
        return false;
      }
    }

    // Category filter
    if (filter.category && filter.category !== 'all') {
      if ((project.category || '').toLowerCase() !== filter.category.toLowerCase()) {
        return false;
      }
    }

    // Tag filter
    if (filter.tag && filter.tag !== 'all') {
      const hasTag = (project.tags || []).some(
        t => t.toLowerCase() === filter.tag.toLowerCase()
      );
      if (!hasTag) {
        return false;
      }
    }

    // Parent / Ecosystem filter
    if (filter.parent && filter.parent !== 'all') {
      if (filter.parent === 'independent') {
        if (project.parent) return false;
      } else {
        if ((project.parent || '').toLowerCase() !== filter.parent.toLowerCase()) {
          return false;
        }
      }
    }

    // Status filter
    if (filter.status && filter.status !== 'all') {
      if (project.status !== filter.status) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => {
    switch (filter.sortBy) {
      case 'number-desc':
        return b.number - a.number;
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'number-asc':
      default:
        return a.number - b.number;
    }
  });
}

/**
 * Automatically assigns the next sequential project number from repository data.
 * Never reuses numbers or manual entries.
 */
export function getNextAvailableNumber(projects: Project[]): number {
  if (!projects.length) return 1;
  const max = Math.max(...projects.map(p => p.number));
  return max + 1;
}

/**
 * Automatically assigns the next sequential ecosystem ID.
 */
export function getNextAvailableEcosystemId(ecosystems: Ecosystem[]): number {
  if (!ecosystems.length) return 1;
  const max = Math.max(...ecosystems.map(e => e.id));
  return max + 1;
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export function generateFolderName(num: number, name: string): string {
  const padNum = String(num).padStart(2, '0');
  const slug = slugify(name);
  return `${padNum}-${slug}`;
}

export function createDefaultReadme(
  num: number,
  name: string,
  category: string,
  description: string,
  parent?: string | null,
  status: string = 'Planned'
): string {
  let content = `# Project ${num} — ${name}\n\n`;
  content += `- **Catalog number:** ${num}\n`;
  content += `- **Category:** ${category}\n`;
  content += `- **Status:** ${status}\n\n`;

  if (parent) {
    content += `### A ${parent} Component\n\n`;
  } else {
    content += `### ${category}\n\n`;
  }

  content += `## Overview\n\n${description || `Project ${num} is an exploratory initiative.`}\n\n`;
  content += `## Current Status\n\n**${status}**\n\nThe exact functionality, technical approach, and scope are defined according to current project phase.\n\n`;

  if (parent) {
    content += `## Project Relationship\n\n- **Parent Project:** ${parent}\n- **Component:** ${name}\n- **Project Type:** Research / Prototype\n\n`;
  }

  content += `## Guiding Principle\n\n**Build with purpose. Define meaningful outcomes. Move from concept to execution.**\n\n`;
  content += `---\n\n## Project Information\n\nThis folder documents an idea and concept only. No implementation is included here, and this description is not a claim that a working project exists.\n\n[← Back to the master project list](../README.md)\n`;

  return content;
}

export async function createProject(
  payload: CreateProjectPayload,
  allProjects: Project[]
): Promise<{ project: Project; persistedToGitHub: boolean }> {
  const name = payload.name.trim();
  if (!name) {
    throw new Error('Project name cannot be empty.');
  }

  // Automatic numbering: always assign next sequential number from existing repository projects
  const num = getNextAvailableNumber(allProjects);
  const folder = generateFolderName(num, name);

  if (allProjects.some(p => p.number === num || p.folder.toLowerCase() === folder.toLowerCase())) {
    throw new Error(`Project #${num} or folder "${folder}" already exists.`);
  }

  const category = payload.category.trim() || 'General';
  const description = (payload.description || '').trim();
  const parent = payload.parent ? payload.parent.trim() : null;
  const status: ProjectStatus = (payload.status as ProjectStatus) || 'Planned';
  const progress = typeof payload.progress === 'number' ? Math.max(0, Math.min(100, Math.round(payload.progress))) : 0;
  const linkedRepo = payload.linkedRepo ? payload.linkedRepo.trim() : undefined;
  const repoUrl = payload.repoUrl ? payload.repoUrl.trim() : (linkedRepo ? `https://github.com/${linkedRepo}` : undefined);

  const tags = Array.from(new Set(payload.tags.map(t => t.trim()).filter(Boolean)));
  if (parent && !tags.includes(parent)) {
    tags.push(parent);
  }

  const readme = payload.readme?.trim() || createDefaultReadme(num, name, category, description, parent, status);

  const session = getGitHubSession();
  const addedBy = payload.addedBy || (session.authenticated && session.username ? {
    devbuildzId: session.devbuildzId || `DBZ-GH-${session.githubId || 0}`,
    username: session.username,
    avatarUrl: session.avatarUrl
  } : undefined);

  let newProject: Project = {
    number: num,
    name,
    folder,
    category,
    status,
    progress,
    linkedRepo,
    repoUrl,
    parent,
    description,
    tags,
    readme,
    addedBy,
    createdAt: new Date().toISOString()
  };

  if (newProject.linkedRepo) {
    try {
      newProject = await syncSingleProjectFromRepo(newProject, session.token || undefined, {
        preserveCustomReadme: Boolean(payload.isCustomReadme)
      });
    } catch {
      // Keep initial project if GitHub sync fails
    }
  }

  let persistedToGitHub = false;

  if (session.authenticated) {
    await persistNewProjectToGitHub(newProject, allProjects);
    persistedToGitHub = true;
  }

  return { project: newProject, persistedToGitHub };
}

export async function updateProject(
  payload: EditProjectPayload,
  allProjects: Project[]
): Promise<{ project: Project; persistedToGitHub: boolean }> {
  const existing = allProjects.find(p => p.number === payload.number);
  if (!existing) {
    throw new Error(`Project #${payload.number} not found.`);
  }

  const name = payload.name.trim();
  if (!name) {
    throw new Error('Project name cannot be empty.');
  }

  const category = payload.category.trim() || 'General';
  const description = payload.description.trim() || existing.description;
  const parent = payload.parent ? payload.parent.trim() : null;
  const status: ProjectStatus = (payload.status as ProjectStatus) || (existing.status as ProjectStatus) || 'Planned';
  const progress = typeof payload.progress === 'number' ? Math.max(0, Math.min(100, Math.round(payload.progress))) : (existing.progress || 0);

  const tags = Array.from(new Set(payload.tags.map(t => t.trim()).filter(Boolean)));
  if (parent && !tags.includes(parent)) {
    tags.push(parent);
  }

  // Preserve existing number and folder name unchanged
  let updatedProject: Project = {
    ...existing,
    name,
    category,
    status,
    progress,
    linkedRepo: payload.linkedRepo !== undefined ? payload.linkedRepo : existing.linkedRepo,
    repoUrl: payload.repoUrl !== undefined ? payload.repoUrl : existing.repoUrl,
    phases: payload.phases !== undefined ? payload.phases : existing.phases,
    mvpProgress: payload.mvpProgress !== undefined ? payload.mvpProgress : existing.mvpProgress,
    lastSyncedAt: payload.lastSyncedAt !== undefined ? payload.lastSyncedAt : existing.lastSyncedAt,
    lastCommitAt: payload.lastCommitAt !== undefined ? payload.lastCommitAt : existing.lastCommitAt,
    parent,
    description,
    tags,
    readme: payload.readme
  };

  const session = getGitHubSession();

  if (
    updatedProject.linkedRepo &&
    (updatedProject.linkedRepo !== existing.linkedRepo || !updatedProject.phases?.length)
  ) {
    try {
      updatedProject = await syncSingleProjectFromRepo(updatedProject, session.token || undefined, {
        preserveCustomReadme: true
      });
    } catch {
      // Keep manual fields if GitHub sync fails
    }
  }

  let persistedToGitHub = false;

  if (session.authenticated) {
    await persistProjectUpdateToGitHub(updatedProject, allProjects);
    persistedToGitHub = true;
  }

  return { project: updatedProject, persistedToGitHub };
}

/* =========================================================================
   ECOSYSTEM CRUD OPERATIONS
   ========================================================================= */

export async function createEcosystem(
  payload: CreateEcosystemPayload,
  allEcosystems: Ecosystem[]
): Promise<{ ecosystem: Ecosystem; persistedToGitHub: boolean }> {
  const name = payload.name.trim();
  if (!name) {
    throw new Error('Ecosystem name cannot be empty.');
  }

  if (allEcosystems.some(e => e.name.toLowerCase() === name.toLowerCase())) {
    throw new Error(`Ecosystem "${name}" already exists.`);
  }

  // Automatic ID assignment
  const id = getNextAvailableEcosystemId(allEcosystems);
  const now = new Date().toISOString();

  const newEco: Ecosystem = {
    id,
    name,
    description: payload.description.trim() || `${name} Ecosystem`,
    icon: payload.icon?.trim() || undefined,
    createdAt: now,
    updatedAt: now
  };

  const session = getGitHubSession();
  let persistedToGitHub = false;

  if (session.authenticated) {
    await persistNewEcosystemToGitHub(newEco, allEcosystems);
    persistedToGitHub = true;
  }

  return { ecosystem: newEco, persistedToGitHub };
}

export async function updateEcosystem(
  payload: EditEcosystemPayload,
  allEcosystems: Ecosystem[],
  allProjects: Project[]
): Promise<{ ecosystem: Ecosystem; updatedProjects: Project[]; persistedToGitHub: boolean }> {
  const existing = allEcosystems.find(e => e.id === payload.id);
  if (!existing) {
    throw new Error(`Ecosystem #${payload.id} not found.`);
  }

  const name = payload.name.trim();
  if (!name) {
    throw new Error('Ecosystem name cannot be empty.');
  }

  if (allEcosystems.some(e => e.id !== payload.id && e.name.toLowerCase() === name.toLowerCase())) {
    throw new Error(`Another ecosystem with name "${name}" already exists.`);
  }

  const oldName = existing.name;
  const now = new Date().toISOString();

  const updatedEco: Ecosystem = {
    ...existing,
    name,
    description: payload.description.trim() || existing.description,
    icon: payload.icon?.trim() || existing.icon,
    updatedAt: now
  };

  // If the ecosystem name changed, cascade update to all assigned projects
  let updatedProjects = allProjects;
  if (oldName !== name) {
    updatedProjects = allProjects.map(p => {
      if (p.parent === oldName) {
        const newTags = p.tags.map(t => (t === oldName ? name : t));
        return { ...p, parent: name, tags: newTags };
      }
      return p;
    });
  }

  const session = getGitHubSession();
  let persistedToGitHub = false;

  if (session.authenticated) {
    await persistEcosystemUpdateToGitHub(updatedEco, allEcosystems);
    // If projects had their parent name updated, persist projects.json
    if (oldName !== name) {
      await persistProjectUpdateToGitHub(updatedProjects.find(p => p.parent === name) || updatedProjects[0], updatedProjects);
    }
    persistedToGitHub = true;
  }

  return { ecosystem: updatedEco, updatedProjects, persistedToGitHub };
}

export async function deleteEcosystem(
  id: number,
  allEcosystems: Ecosystem[],
  allProjects: Project[]
): Promise<{ deletedId: number; persistedToGitHub: boolean }> {
  const existing = allEcosystems.find(e => e.id === id);
  if (!existing) {
    throw new Error(`Ecosystem #${id} not found.`);
  }

  // IMPORTANT SAFEGUARD: Cannot delete ecosystem if projects are still assigned to it
  const assignedProjects = allProjects.filter(p => (p.parent || '').toLowerCase() === existing.name.toLowerCase());
  if (assignedProjects.length > 0) {
    throw new Error(
      `Cannot delete ecosystem "${existing.name}". There are ${assignedProjects.length} project(s) assigned to it (e.g. #${assignedProjects[0].number} ${assignedProjects[0].name}). Please reassign or detach these projects first.`
    );
  }

  const session = getGitHubSession();
  let persistedToGitHub = false;

  if (session.authenticated) {
    await persistEcosystemDeletionToGitHub(id, allEcosystems);
    persistedToGitHub = true;
  }

  return { deletedId: id, persistedToGitHub };
}

export async function deleteProject(
  projectToDelete: Project,
  allProjects: Project[]
): Promise<{ remainingProjects: Project[]; persistedToGitHub: boolean }> {
  const remainingProjects = allProjects.filter(
    (p) => !(p.number === projectToDelete.number && p.folder === projectToDelete.folder)
  );

  if (remainingProjects.length === allProjects.length) {
    throw new Error(`Project #${projectToDelete.number} (${projectToDelete.name}) not found.`);
  }

  const session = getGitHubSession();
  let persistedToGitHub = false;

  if (session.authenticated) {
    await persistProjectDeletionToGitHub(projectToDelete, remainingProjects);
    persistedToGitHub = true;
  }

  return { remainingProjects, persistedToGitHub };
}
