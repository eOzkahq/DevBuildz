import React, { useState } from 'react';
import { Project, ProjectStatus, CreateProjectPayload, GitHubAuth, Ecosystem } from '../types/project';
import { GitHubRepoSummary } from '../services/githubSync';
import { getNextAvailableNumber, generateFolderName, createDefaultReadme } from '../services/projectService';
import { X, Plus, AlertCircle, CheckCircle2, Loader2, Github, Activity, ShieldAlert, Sparkles, Folder, GitBranch } from 'lucide-react';

function parseGitHubRepoInput(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const urlMatch = trimmed.match(/github\.com\/([^/\s]+\/[^/\s#?]+)/i);
  if (urlMatch) {
    return urlMatch[1].replace(/\.git$/i, '');
  }
  if (/^[^/\s]+\/[^/\s]+$/.test(trimmed)) {
    return trimmed.replace(/\.git$/i, '');
  }
  return undefined;
}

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

  const [repoInput, setRepoInput] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(availableCategories[0] || 'AI / Developer Tools');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [parent, setParent] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Planned');
  const [progress, setProgress] = useState<number>(0);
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

    const parsedRepo = parseGitHubRepoInput(repoInput);
    if (repoInput.trim() && !parsedRepo) {
      setError('Enter a valid GitHub URL (https://github.com/owner/repo) or owner/repo.');
      return;
    }

    const effectiveName = name.trim() || (parsedRepo ? parsedRepo.split('/')[1] : '');
    if (!effectiveName) {
      setError('Please provide a project name or GitHub repository.');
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
      : createDefaultReadme(assignedNumber, effectiveName, targetCategory, description, parent || null, status);

    setLoading(true);
    try {
      await onSubmit({
        name: effectiveName,
        number: assignedNumber,
        category: targetCategory,
        description: description.trim(),
        parent: parent.trim() || null,
        status,
        progress: Math.max(0, Math.min(100, progress)),
        linkedRepo: parsedRepo,
        repoUrl: parsedRepo ? `https://github.com/${parsedRepo}` : undefined,
        tags,
        readme: initialReadme
      });

      setSuccess(`Project #${assignedNumber} created${parsedRepo ? ' & synced from GitHub' : ''} successfully!`);
      setTimeout(() => {
        onClose();
        setRepoInput('');
        setName('');
        setDescription('');
        setTagsInput('');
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

          {/* GitHub Repository Link / owner/repo (Auto-Sync) */}
          <div className="form-group" style={{ background: 'rgba(14, 22, 38, 0.7)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(56, 189, 248, 0.2)', marginBottom: '16px' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8' }}>
              <GitBranch size={14} />
              GitHub Repository Link or <code>owner/repo</code> (Auto-Syncs README & Milestones)
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="https://github.com/owner/repo or owner/repo"
              list="devbuildz-create-user-repos"
              value={repoInput}
              onChange={(e) => {
                const val = e.target.value;
                setRepoInput(val);
                const parsed = parseGitHubRepoInput(val);
                if (parsed && !name.trim()) {
                  setName(parsed.split('/')[1]);
                }
              }}
              autoFocus
            />
            {userRepos.length > 0 && (
              <datalist id="devbuildz-create-user-repos">
                {userRepos.map((r) => (
                  <option key={r.nameWithOwner} value={r.nameWithOwner} />
                ))}
              </datalist>
            )}
            <span style={{ fontSize: '0.73rem', color: '#94a3b8', display: 'block', marginTop: '6px' }}>
              Optional: Paste a GitHub repo URL or pick from your account to automatically fetch README, milestones, and phase-wise progress on creation.
            </span>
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

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description / Summary</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '65px' }}
              placeholder="What is the concept and focus of this project?"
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
