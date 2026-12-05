import React, { useState, useEffect } from 'react';
import { Project, ProjectStatus, EditProjectPayload, GitHubAuth, Ecosystem } from '../types/project';
import { GitHubRepoSummary, suggestMatchingRepo } from '../services/githubSync';
import { X, Save, AlertCircle, CheckCircle2, Loader2, Github, Activity, ShieldAlert, GitBranch, Trash2 } from 'lucide-react';

interface EditProjectModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  availableCategories: string[];
  ecosystems: Ecosystem[];
  auth: GitHubAuth;
  userRepos?: GitHubRepoSummary[];
  onOpenConnectModal: () => void;
  onDelete?: (project: Project) => Promise<void>;
  onSubmit: (payload: EditProjectPayload) => Promise<void>;
}

export const EditProjectModal: React.FC<EditProjectModalProps> = ({
  project,
  isOpen,
  onClose,
  availableCategories,
  ecosystems,
  auth,
  userRepos = [],
  onOpenConnectModal,
  onDelete,
  onSubmit
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [parent, setParent] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Planned');
  const [progress, setProgress] = useState<number>(0);
  const [linkedRepo, setLinkedRepo] = useState('');
  const [readme, setReadme] = useState('');

  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setName(project.name);
      setCategory(project.category);
      setDescription(project.description);
      setTagsInput((project.tags || []).join(', '));
      setParent(project.parent || '');
      setStatus((project.status as ProjectStatus) || 'Planned');
      setProgress(typeof project.progress === 'number' ? project.progress : 0);
      setLinkedRepo(project.linkedRepo || '');
      setReadme(project.readme || '');
      setConfirmDelete(false);
      setError(null);
      setSuccess(null);
    }
  }, [project]);

  if (!isOpen || !project) return null;

  const targetCategory = category === 'new' ? customCategory : (category || 'General');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError('Project name cannot be empty.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    setLoading(true);
    try {
      const cleanRepo = linkedRepo.trim() || undefined;
      await onSubmit({
        number: project.number,
        name: name.trim(),
        category: targetCategory,
        description: description.trim(),
        parent: parent.trim() || null,
        status,
        progress: Math.max(0, Math.min(100, progress)),
        linkedRepo: cleanRepo,
        repoUrl: cleanRepo ? `https://github.com/${cleanRepo}` : undefined,
        tags,
        readme: readme.trim()
      });

      setSuccess(`Project #${project.number} updated successfully!`);
      setTimeout(() => {
        onClose();
        setSuccess(null);
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to update project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '820px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="project-number-badge">
              #{String(project.number).padStart(2, '0')}
            </span>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Edit Project</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Folder: <code>{project.folder}/</code> (Unchanged)
              </span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '8px',
              padding: '12px 16px',
              color: '#fca5a5',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px'
            }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: '8px',
              padding: '12px 16px',
              color: '#6ee7b7',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px'
            }}>
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          {!auth.authenticated && (
            <div style={{
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              borderRadius: '8px',
              padding: '12px 16px',
              color: '#fcd34d',
              fontSize: '0.82rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '18px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldAlert size={18} />
                <span>Local mode: Connect GitHub token or paste into <code>.env.local</code> to persist directly.</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onOpenConnectModal}
              >
                <Github size={14} />
                Connect
              </button>
            </div>
          )}

          {/* Row 1: Name & Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Project Name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. CodeAtlas"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Project Status</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Row 2: Category & Ecosystem */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="new">+ Add Custom Category</option>
              </select>
              {category === 'new' && (
                <input
                  type="text"
                  className="form-input"
                  style={{ marginTop: '8px' }}
                  placeholder="Enter custom category name"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  required
                />
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Ecosystem Assignment</label>
              <select
                className="form-select"
                value={parent}
                onChange={(e) => setParent(e.target.value)}
              >
                <option value="">Independent (No Ecosystem)</option>
                {ecosystems.map((eco) => (
                  <option key={eco.id} value={eco.name}>
                    {eco.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Linked GitHub Repository */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <GitBranch size={14} color="#38bdf8" />
              Linked GitHub Repository (owner/repo)
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: '220px' }}
                placeholder="e.g. username/my-project"
                list="devbuildz-user-repos"
                value={linkedRepo}
                onChange={(e) => setLinkedRepo(e.target.value)}
              />
              {userRepos.length > 0 && (
                <datalist id="devbuildz-user-repos">
                  {userRepos.map((r) => (
                    <option key={r.nameWithOwner} value={r.nameWithOwner} />
                  ))}
                </datalist>
              )}
              {(() => {
                const suggestion = !linkedRepo && userRepos.length > 0 ? suggestMatchingRepo(project, userRepos) : null;
                return suggestion ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setLinkedRepo(suggestion.repo.nameWithOwner)}
                    title={`Auto-matched (${suggestion.score}% confidence)`}
                  >
                    Use match: {suggestion.repo.nameWithOwner}
                  </button>
                ) : null;
              })()}
            </div>
          </div>

          {/* Progress Indicator Slider & Input */}
          <div className="form-group" style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="form-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Activity size={14} color="#38bdf8" />
                Manual Progress Percentage (0–100%)
              </label>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.9rem', color: progress === 100 ? '#34d399' : '#38bdf8' }}>
                {progress}%
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={progress}
                onChange={(e) => setProgress(parseInt(e.target.value, 10))}
                style={{ flex: 1, accentColor: '#38bdf8', cursor: 'pointer' }}
              />
              <input
                type="number"
                min="0"
                max="100"
                className="form-input"
                style={{ width: '80px', textAlign: 'center', padding: '6px' }}
                value={progress}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setProgress(isNaN(val) ? 0 : Math.max(0, Math.min(100, val)));
                }}
              />
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '65px' }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of the project concept..."
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. AI, Developer Tools, Agentic"
            />
          </div>

          {/* README Markdown */}
          <div className="form-group">
            <label className="form-label">README.md Documentation</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '160px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
              value={readme}
              onChange={(e) => setReadme(e.target.value)}
            />
          </div>

          <div className="modal-footer" style={{ margin: '24px -24px -24px -24px', justifyContent: 'space-between' }}>
            <div>
              {onDelete && (
                confirmDelete ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: '#ef4444', color: '#fff', border: 'none' }}
                      disabled={loading}
                      onClick={async () => {
                        setError(null);
                        setLoading(true);
                        try {
                          await onDelete(project);
                          onClose();
                        } catch (err: any) {
                          setError(err.message || 'Failed to delete project.');
                        } finally {
                          setLoading(false);
                        }
                      }}
                    >
                      <Trash2 size={14} />
                      <span>Confirm Delete</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={loading}
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.35)' }}
                    disabled={loading}
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 size={14} />
                    <span>Delete Project</span>
                  </button>
                )
              )}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Saving to GitHub...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
