import React, { useState } from 'react';
import { Project, ProjectStatus, CreateProjectPayload, GitHubAuth, Ecosystem } from '../types/project';
import { GitHubRepoSummary } from '../services/githubSync';
import { getNextAvailableNumber, generateFolderName, createDefaultReadme } from '../services/projectService';
import { X, Plus, AlertCircle, CheckCircle2, Loader2, Github, Activity, ShieldAlert, Sparkles, Folder, GitBranch } from 'lucide-react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingProjects: Project[];
  ecosystems: Ecosystem[];
  availableCategories: string[];
  auth: GitHubAuth;
  userRepos?: GitHubRepoSummary[];
  onOpenConnectModal: () => void;
  onSubmit: (payload: CreateProjectPayload) => Promise<void>;
}

function normalizeRepoInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/github\.com\/([^\/\s]+\/[^\/\s#?]+)/i);
  if (match && match[1]) {
    return match[1].replace(/\.git$/i, '');
  }
  return trimmed.replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  existingProjects,
  ecosystems,
  availableCategories,
  auth,
  userRepos = [],
  onOpenConnectModal,
  onSubmit
}) => {
  // Automatic Numbering: Always sequential, never manual
  const assignedNumber = getNextAvailableNumber(existingProjects);

  const [name, setName] = useState('');
  const [category, setCategory] = useState(availableCategories[0] || 'AI / Developer Tools');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [parent, setParent] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Planned');
  const [progress, setProgress] = useState<number>(0);
  const [linkedRepoInput, setLinkedRepoInput] = useState('');
  const [readme, setReadme] = useState('');
  const [isCustomReadme, setIsCustomReadme] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const targetCategory = category === 'new' ? customCategory : (category || 'General');
  const previewFolder = generateFolderName(assignedNumber, name || 'new-project');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError('Please provide a project name.');
      return;
    }

    if (category === 'new' && !customCategory.trim()) {
      setError('Please provide the new category name.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const initialReadme = isCustomReadme && readme.trim()
      ? readme
      : createDefaultReadme(assignedNumber, name, targetCategory, description, parent || null, status);

    const cleanRepo = normalizeRepoInput(linkedRepoInput) || undefined;

    setLoading(true);
    try {
      await onSubmit({
        name: name.trim(),
        number: assignedNumber,
        category: targetCategory,
        description: description.trim(),
        parent: parent.trim() || null,
        status,
        progress: Math.max(0, Math.min(100, progress)),
        linkedRepo: cleanRepo,
        repoUrl: cleanRepo ? `https://github.com/${cleanRepo}` : undefined,
        tags,
        readme: initialReadme,
        isCustomReadme
      });

      setSuccess(`Project #${assignedNumber} created successfully!`);
      setTimeout(() => {
        onClose();
        setName('');
        setDescription('');
        setTagsInput('');
        setLinkedRepoInput('');
        setReadme('');
        setIsCustomReadme(false);
        setSuccess(null);
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to create project.');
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
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <Plus size={18} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Create New Project</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Auto-assigned: <strong>Project #{assignedNumber}</strong> in <code>{previewFolder}/</code>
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
                <span>Sign in with GitHub to link your DevBuildz ID and publish this project to the shared catalog.</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onOpenConnectModal}
              >
                <Github size={14} />
                Sign in
              </button>
            </div>
          )}

          {auth.authenticated && auth.username && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.22)',
              borderRadius: '8px',
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
              fontSize: '0.8rem',
              color: '#6ee7b7'
            }}>
              <span>Adding as <strong>@{auth.username}</strong></span>
              {auth.devbuildzId && (
                <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem', background: 'rgba(16, 185, 129, 0.18)', padding: '2px 8px', borderRadius: '9999px' }}>
                  {auth.devbuildzId}
                </span>
              )}
            </div>
          )}

          {/* Automatic Numbering Info Banner */}
          <div style={{
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            borderRadius: '8px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            fontSize: '0.82rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8' }}>
              <Sparkles size={16} />
              <span>Catalog number automatically assigned: <strong>#{assignedNumber}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontFamily: 'monospace' }}>
              <Folder size={13} />
              <span>{previewFolder}/</span>
            </div>
          </div>

          {/* Row 1: Name & Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Project Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Adaptive Network Engine"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Initial Status</label>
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

          {/* Progress Indicator Slider & Input */}
          <div className="form-group" style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="form-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Activity size={14} color="#38bdf8" />
                Initial Progress Percentage (0–100%)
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

          {/* GitHub Repository Link */}
          <div className="form-group" style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <GitBranch size={14} color="#38bdf8" />
              GitHub Repository (Optional)
            </label>
            {userRepos.length > 0 && (
              <select
                className="form-select"
                style={{ marginBottom: '8px' }}
                value={userRepos.some(r => r.nameWithOwner === linkedRepoInput) ? linkedRepoInput : ''}
                onChange={(e) => {
                  const selectedFull = e.target.value;
                  setLinkedRepoInput(selectedFull);
                  const found = userRepos.find(r => r.nameWithOwner === selectedFull);
                  if (found) {
                    if (!name.trim()) setName(found.name);
                    if (!description.trim() && found.description) setDescription(found.description);
                    if (!tagsInput.trim() && found.topics.length > 0) setTagsInput(found.topics.join(', '));
                  }
                }}
              >
                <option value="">-- Select from your GitHub repositories --</option>
                {userRepos.map((repo) => (
                  <option key={repo.nameWithOwner} value={repo.nameWithOwner}>
                    {repo.nameWithOwner}{repo.isPrivate ? ' (private)' : ''}
                  </option>
                ))}
              </select>
            )}
            <input
              type="text"
              className="form-input"
              placeholder="owner/repo or https://github.com/owner/repo"
              value={linkedRepoInput}
              onChange={(e) => setLinkedRepoInput(e.target.value)}
            />
          </div>

          {/* Custom Description */}
          <div className="form-group">
            <label className="form-label">Custom Description (Optional)</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '65px' }}
              placeholder="Add a custom description if you want (or leave blank / auto-filled from repo)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. AI, Networking, Research"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          {/* Custom README Toggle */}
          <div className="form-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label className="form-label" style={{ margin: 0 }}>Project README.md</label>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  if (!isCustomReadme && !readme) {
                    setReadme(createDefaultReadme(assignedNumber, name, targetCategory, description, parent || null, status));
                  }
                  setIsCustomReadme(!isCustomReadme);
                }}
                style={{ fontSize: '0.75rem', padding: '2px 8px' }}
              >
                {isCustomReadme ? 'Revert to Auto-Generated' : 'Customize Markdown Template'}
              </button>
            </div>

            {isCustomReadme ? (
              <textarea
                className="form-textarea"
                style={{ minHeight: '160px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                value={readme}
                onChange={(e) => setReadme(e.target.value)}
              />
            ) : (
              <div style={{
                background: 'rgba(7, 11, 20, 0.4)',
                border: '1px dashed rgba(148, 163, 184, 0.2)',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                color: '#94a3b8'
              }}>
                A standardized DevBuildz README will be created automatically in <code>{previewFolder}/README.md</code>.
              </div>
            )}
          </div>

          <div className="modal-footer" style={{ margin: '24px -24px -24px -24px' }}>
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
                  <span>Committing Project #{assignedNumber}...</span>
                </>
              ) : (
                <>
                  <Plus size={16} />
                  <span>Create Project #{assignedNumber}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
