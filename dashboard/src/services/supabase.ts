import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Project, Ecosystem } from '../types/project';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabase);
}

function rowToProject(row: any): Project {
  return {
    number: row.number,
    name: row.name,
    folder: row.folder,
    category: row.category || 'General',
    status: row.status || 'Planned',
    progress: typeof row.progress === 'number' ? row.progress : 0,
    mvpProgress: typeof row.mvp_progress === 'number' ? row.mvp_progress : undefined,
    linkedRepo: row.linked_repo || undefined,
    repoUrl: row.repo_url || undefined,
    lastSyncedAt: row.last_synced_at || undefined,
    lastCommitAt: row.last_commit_at || undefined,
    phases: Array.isArray(row.phases) ? row.phases : undefined,
    parent: row.parent || null,
    description: row.description || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    readme: row.readme || ''
  };
}

function projectToRow(p: Project): Record<string, any> {
  return {
    number: p.number,
    name: p.name,
    folder: p.folder,
    category: p.category || 'General',
    status: p.status || 'Planned',
    progress: typeof p.progress === 'number' ? p.progress : 0,
    mvp_progress: typeof p.mvpProgress === 'number' ? p.mvpProgress : null,
    linked_repo: p.linkedRepo || null,
    repo_url: p.repoUrl || null,
    last_synced_at: p.lastSyncedAt || null,
    last_commit_at: p.lastCommitAt || null,
    phases: p.phases || [],
    parent: p.parent || null,
    description: p.description || '',
    tags: p.tags || [],
    readme: p.readme || '',
    updated_at: new Date().toISOString()
  };
}

export async function fetchProjectsFromSupabase(): Promise<Project[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('number', { ascending: true });

  if (error) throw new Error(`Supabase fetch projects error: ${error.message}`);
  return (data || []).map(rowToProject);
}

export async function upsertProjectToSupabase(project: Project): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('projects')
    .upsert(projectToRow(project), { onConflict: 'number' });

  if (error) throw new Error(`Supabase save project error: ${error.message}`);
}

export async function upsertProjectsBatchToSupabase(projects: Project[]): Promise<void> {
  if (!supabase || projects.length === 0) return;
  const { error } = await supabase
    .from('projects')
    .upsert(projects.map(projectToRow), { onConflict: 'number' });

  if (error) throw new Error(`Supabase batch sync error: ${error.message}`);
}

export async function fetchEcosystemsFromSupabase(): Promise<Ecosystem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('ecosystems')
    .select('*')
    .order('id', { ascending: true });

  if (error) throw new Error(`Supabase fetch ecosystems error: ${error.message}`);
  return (data || []).map((row: any) => ({
    id: row.id,
    name: row.name,
    description: row.description || '',
    icon: row.icon || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));
}

export async function upsertEcosystemToSupabase(eco: Ecosystem): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('ecosystems')
    .upsert(
      {
        id: eco.id,
        name: eco.name,
        description: eco.description,
        icon: eco.icon || null,
        created_at: eco.createdAt,
        updated_at: eco.updatedAt
      },
      { onConflict: 'id' }
    );

  if (error) throw new Error(`Supabase save ecosystem error: ${error.message}`);
}

export async function deleteEcosystemFromSupabase(id: number): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('ecosystems').delete().eq('id', id);
  if (error) throw new Error(`Supabase delete ecosystem error: ${error.message}`);
}
