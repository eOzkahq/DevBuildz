import React, { useState, useEffect } from 'react';
import { Project, EditProjectPayload, GitHubAuth } from '../types/project';
import { X, Save, AlertCircle, CheckCircle2, Loader2, Github } from 'lucide-react';

interface EditProjectModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  availableCategories: string[];
  auth: GitHubAuth;
  onOpenConnectModal: () => void;
  onSubmit: (payload: EditProjectPayload) => Promise<void>;
}

export const EditProjectModal: React.FC<EditProjectModalProps> = ({
  project,
  isOpen,
  onClose,
  availableCategories,
  auth,
  onOpenConnectModal,
  onSubmit
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [parent, setParent] = useState('');
  const [readme, setReadme] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setName(project.name);
      setCategory(project.category);
      setDescription(project.description);
      setTagsInput((project.tags || []).join(', '));
      setParent(project.parent || '');
      setReadme(project.readme || '');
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
      await onSubmit({
        number: project.number,
        name: name.trim(),
        category: targetCategory,
        description: description.trim(),
        parent: parent.trim() || null,
        tags,
        readme: readme.trim()
      });

      setSuccess(`Project #${project.number} updated successfully!`);
      setTimeout(() => {
        onClose();
        setSuccess(null);
      }, 1200);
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
        style={{ maxWidth: '800px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="project-number-badge">
              #{String(project.number).padStart(2, '0')}
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Edit Project</h2>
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
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '18px'
            }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={{
              background: 'rgba(52, 211, 153, 0.15)',
              border: '1px solid rgba(52, 211, 153, 0.4)',
              borderRadius: '8px',
              padding: '12px 16px',
              color: '#6ee7b7',
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '18px'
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
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '18px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Github size={16} />
                <span>Connect GitHub to commit changes directly to repository.</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onOpenConnectModal}
              >
                Connect Token
              </button>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Project Name *</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Repository Folder</label>
              <input
                type="text"
                className="form-input"
                value={project.folder}
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed', fontFamily: 'var(--font-mono)' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="new">+ Create New Category</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Parent Ecosystem</label>
              <select
                className="form-input"
                value={parent}
                onChange={(e) => setParent(e.target.value)}
              >
                <option value="">None (Independent)</option>
                <option value="VIBHU">VIBHU</option>
                <option value="Zenoska">Zenoska</option>
                <option value="CodeAtlas">CodeAtlas</option>
              </select>
            </div>
          </div>

          {category === 'new' && (
            <div className="form-group">
              <label className="form-label">New Category Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Robotics"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Short Description</label>
            <input
              type="text"
              className="form-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">README.md Markdown</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: '220px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
              value={readme}
              onChange={(e) => setReadme(e.target.value)}
              required
            />
          </div>

          <div className="modal-footer" style={{ margin: '0 -24px -24px -24px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving & Persisting...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
