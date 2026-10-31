import { Project, ProjectFilter, CategoryStats, TagStats, CreateProjectPayload, EditProjectPayload } from '../types/project';
import { persistNewProjectToGitHub, persistProjectUpdateToGitHub, getGitHubSession } from './github';

export async function loadInitialProjects(): Promise<Project[]> {
  try {
    // Attempt to load from relative public path
    const response = await fetch('./data/projects.json', {
      headers: {
        'Cache-Control': 'no-cache'
      }
    });
    if (response.ok) {
      const data: Project[] = await response.json();
      return data.sort((a, b) => a.number - b.number);
    }
  } catch (err) {
    console.warn('Could not load ./data/projects.json relative path:', err);
  }

  // Fallback to fetch from root /data/projects.json
  try {
    const response = await fetch('/data/projects.json');
    if (response.ok) {
      const data: Project[] = await response.json();
      return data.sort((a, b) => a.number - b.number);
    }
  } catch (err) {
    console.warn('Could not load /data/projects.json:', err);
  }

  return [];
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

export function filterProjects(projects: Project[], filter: ProjectFilter): Project[] {
  const searchLower = filter.search.trim().toLowerCase();

  return projects.filter(project => {
    // Search matching
    if (searchLower) {
      const numMatch = String(project.number).includes(searchLower) || `#${project.number}`.includes(searchLower);
      const nameMatch = project.name.toLowerCase().includes(searchLower);
      const descMatch = (project.description || '').toLowerCase().includes(searchLower);
      const catMatch = (project.category || '').toLowerCase().includes(searchLower);
      const tagMatch = (project.tags || []).some(t => t.toLowerCase().includes(searchLower));
      const folderMatch = project.folder.toLowerCase().includes(searchLower);
      if (!numMatch && !nameMatch && !descMatch && !catMatch && !tagMatch && !folderMatch) {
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

    // Parent filter
    if (filter.parent && filter.parent !== 'all') {
      if (filter.parent === 'independent') {
        if (project.parent) return false;
      } else {
        if ((project.parent || '').toLowerCase() !== filter.parent.toLowerCase()) {
          return false;
        }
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

export function getNextAvailableNumber(projects: Project[]): number {
  if (!projects.length) return 1;
  const max = Math.max(...projects.map(p => p.number));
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

export function createDefaultReadme(num: number, name: string, category: string, description: string, parent?: string | null): string {
  let content = `# Project ${num} — ${name}\n\n`;
  content += `- **Catalog number:** ${num}\n`;
  content += `- **Category:** ${category}\n`;
  content += `- **Status:** Concept and exploration stage\n\n`;

  if (parent) {
    content += `### A ${parent} Component\n\n`;
  } else {
    content += `### ${category}\n\n`;
  }

  content += `## Overview\n\n${description || `Project ${num} is an exploratory initiative.`}\n\n`;
  content += `## Current Status\n\n**Concept and exploration phase.**\n\nThe exact functionality, technical approach, and scope are yet to be defined.\n\n`;
  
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
  // Validate name
  const name = payload.name.trim();
  if (!name) {
    throw new Error('Project name cannot be empty.');
  }

  // Validate number
  const num = payload.number ?? getNextAvailableNumber(allProjects);
  if (num <= 0) {
    throw new Error('Project number must be greater than 0.');
  }

  if (allProjects.some(p => p.number === num)) {
    throw new Error(`Project #${num} already exists. Please choose a different number.`);
  }

  const folder = generateFolderName(num, name);
  if (allProjects.some(p => p.folder.toLowerCase() === folder.toLowerCase())) {
    throw new Error(`Project folder "${folder}" already exists.`);
  }

  const category = payload.category.trim() || 'General';
  const description = payload.description.trim() || `${name} — ${category}`;
  const parent = payload.parent ? payload.parent.trim() : null;
  const tags = Array.from(new Set(payload.tags.map(t => t.trim()).filter(Boolean)));
  if (parent && !tags.includes(parent)) {
    tags.push(parent);
  }

  const readme = payload.readme?.trim() || createDefaultReadme(num, name, category, description, parent);

  const newProject: Project = {
    number: num,
    name,
    folder,
    category,
    status: 'Concept and exploration stage',
    parent,
    description,
    tags,
    readme
  };

  const session = getGitHubSession();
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
  const tags = Array.from(new Set(payload.tags.map(t => t.trim()).filter(Boolean)));
  if (parent && !tags.includes(parent)) {
    tags.push(parent);
  }

  const updatedProject: Project = {
    ...existing,
    name,
    category,
    parent,
    description,
    tags,
    readme: payload.readme
  };

  const session = getGitHubSession();
  let persistedToGitHub = false;

  if (session.authenticated) {
    await persistProjectUpdateToGitHub(updatedProject, allProjects);
    persistedToGitHub = true;
  }

  return { project: updatedProject, persistedToGitHub };
}
