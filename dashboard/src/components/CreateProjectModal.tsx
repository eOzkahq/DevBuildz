import React, { useState } from 'react';
import { Project, CreateProjectPayload, GitHubAuth } from '../types/project';
import { getNextAvailableNumber, generateFolderName, createDefaultReadme } from '../services/projectService';
import { X, Plus, AlertCircle, CheckCircle2, Loader2, Github } from 'lucide-react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingProjects: Project[];
  availableCategories: string[];
  auth: GitHubAuth;
  onOpenConnectModal: () => void;
  onSubmit: (payload: CreateProjectPayload) => Promise<void>;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  existingProjects,
  availableCategories,
  auth,
  onOpenConnectModal,
  onSubmit
}) => {
  const nextNumber = getNextAvailableNumber(existingProjects);

  const [name, setName] = useState('');
  const [customNumber, setCustomNumber] = useState<number>(nextNumber);
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [parent, setParent] = useState('');
  const [readme, setReadme] = useState('');
  const [isCustomReadme, setIsCustomReadme] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const targetCategory = category === 'new' ? customCategory : (category || 'General');
  const targetNumber = Number(customNumber) || nextNumber;
  const previewFolder = generateFolderName(targetNumber, name || 'project-name');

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
      : createDefaultReadme(targetNumber, name, targetCategory, description, parent || null);

    setLoading(true);
    try {
      await onSubmit({
        name: name.trim(),
        number: targetNumber,
        category: targetCategory,
        description: description.trim(),
        parent: parent.trim() || null,
        tags,
        readme: initialReadme
      });

      setSuccess(`Project #${targetNumber} created successfully!`);
      setTimeout(() => {
        onClose();
        setName('');
        setDescription('');
        setTagsInput('');
        setParent('');
        setReadme('');
        setIsCustomReadme(false);
        setSuccess(null);
      }, 1200);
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
        style={{ maxWidth: '750px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '30px', height: '30px' }}>
              <Plus size={18} color="#fff" />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Create New Project</h2>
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
                <span>Connect GitHub to commit files directly to repository.</span>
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
                placeholder="e.g. Neural Audio Synthesizer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Catalog #</label>
              <input
                type="number"
                className="form-input"
                value={customNumber}
                onChange={(e) => setCustomNumber(parseInt(e.target.value) || 1)}
                min={1}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Target Folder Name: <code style={{ color: '#38bdf8' }}>{previewFolder}/</code>
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select Category...</option>
                {availableCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="new">+ Create New Category</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Parent Ecosystem (Optional)</label>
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
                placeholder="e.g. Quantum Computing"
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
              placeholder="Concise 1-2 sentence overview of the project concept..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. AI, Audio, RealTime, WebAudio"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label className="form-label">Initial README Content</label>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  if (!isCustomReadme) {
                    setReadme(createDefaultReadme(targetNumber, name, targetCategory, description, parent || null));
                  }
                  setIsCustomReadme(!isCustomReadme);
                }}
              >
                {isCustomReadme ? 'Use Auto-Generated Template' : 'Customize README'}
              </button>
            </div>

            {isCustomReadme ? (
              <textarea
                className="form-textarea"
                style={{ minHeight: '160px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
                value={readme}
                onChange={(e) => setReadme(e.target.value)}
              />
            ) : (
              <div style={{
                background: 'rgba(7, 11, 20, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '0.82rem',
                color: '#94a3b8'
              }}>
                A standardized DevBuildz README adhering to repository conventions will be automatically generated with overview, guiding principles, and project metadata.
              </div>
            )}
          </div>

          <div className="modal-footer" style={{ margin: '0 -24px -24px -24px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Creating & Persisting...</span>
                </>
              ) : (
                <>
                  <Plus size={16} />
                  <span>Create Project</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
