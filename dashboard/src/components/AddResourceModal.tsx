import React, { useState } from 'react';
import { RESOURCE_CATEGORIES, CreateResourcePayload, ResourceStatus } from '../types/resource';
import { Ecosystem } from '../types/project';
import { X, BookOpen } from 'lucide-react';

interface AddResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateResourcePayload) => Promise<void>;
  ecosystems: Ecosystem[];
}

export const AddResourceModal: React.FC<AddResourceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  ecosystems
}) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<string>('AI Skills');
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [ecosystemId, setEcosystemId] = useState<string>('none');
  const [status, setStatus] = useState<ResourceStatus>('Discovered');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide a resource name.');
      return;
    }
    if (!url.trim()) {
      setError('Please provide a resource URL.');
      return;
    }

    // Basic URL validation
    try {
      new URL(url.trim());
    } catch {
      setError('Please enter a valid URL (e.g. https://github.com/owner/repo).');
      return;
    }

    const finalCategory = isCustomCategory && customCategory.trim()
      ? customCategory.trim()
      : category;

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    setLoading(true);
    try {
      await onSubmit({
        name: name.trim(),
        url: url.trim(),
        category: finalCategory,
        description: description.trim(),
        tags,
        ecosystemId: ecosystemId === 'none' ? null : parseInt(ecosystemId, 10),
        status,
        notes: notes.trim()
      });

      // Reset form and close
      setName('');
      setUrl('');
      setCategory('AI Skills');
      setCustomCategory('');
      setIsCustomCategory(false);
      setDescription('');
      setTagsInput('');
      setEcosystemId('none');
      setStatus('Discovered');
      setNotes('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add resource.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '640px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <BookOpen size={18} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Add to Resource Library</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Save useful links, repositories, skills, and tools
              </span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body" style={{ display: 'flex', flexDirection: 'column' }}>
          {error && (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#fca5a5',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}
            >
              {error}
            </div>
          )}

          {/* Resource Name */}
          <div className="form-group">
            <label className="form-label">Resource Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Model Context Protocol (MCP) or Antigravity SDK"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* Resource URL */}
          <div className="form-group">
            <label className="form-label">Resource URL *</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://github.com/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* Category & Status Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              {!isCustomCategory ? (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setIsCustomCategory(true);
                      } else {
                        setCategory(e.target.value);
                      }
                    }}
                    disabled={loading}
                  >
                    {RESOURCE_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="__custom__">+ Add Custom Category...</option>
                  </select>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter custom category"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    autoFocus
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setIsCustomCategory(false);
                      setCustomCategory('');
                    }}
                    title="Choose from existing list"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Status *</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as ResourceStatus)}
                disabled={loading}
              >
                <option value="Discovered">Discovered</option>
                <option value="Evaluating">Evaluating</option>
                <option value="Useful">Useful</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          {/* Ecosystem Association (optional) */}
          <div className="form-group">
            <label className="form-label">Ecosystem Association (Optional)</label>
            <select
              className="form-select"
              value={ecosystemId}
              onChange={(e) => setEcosystemId(e.target.value)}
              disabled={loading}
            >
              <option value="none">Independent (No Ecosystem)</option>
              {ecosystems.map(eco => (
                <option key={eco.id} value={eco.id}>{eco.name}</option>
              ))}
            </select>
          </div>

          {/* Short Description */}
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <textarea
              className="form-textarea"
              rows={3}
              style={{ minHeight: '80px' }}
              placeholder="Brief summary of what this resource is and why it's useful..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. AI, CLI, Testing, Open Source"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Personal / Team Notes */}
          <div className="form-group">
            <label className="form-label">Personal / Team Notes</label>
            <textarea
              className="form-textarea"
              rows={3}
              style={{ minHeight: '80px' }}
              placeholder="Private findings, setup pointers, or intended use cases..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Actions */}
          <div className="modal-footer" style={{ margin: '10px -24px -24px -24px' }}>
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
              {loading ? 'Saving...' : 'Add Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
