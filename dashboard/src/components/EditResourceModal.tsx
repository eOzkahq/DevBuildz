import React, { useState, useEffect } from 'react';
import { RESOURCE_CATEGORIES, EditResourcePayload, ResourceStatus, ResourceItem } from '../types/resource';
import { Ecosystem } from '../types/project';
import { X, Edit3, Trash2 } from 'lucide-react';

interface EditResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  resource: ResourceItem | null;
  onSubmit: (payload: EditResourcePayload) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  ecosystems: Ecosystem[];
}

export const EditResourceModal: React.FC<EditResourceModalProps> = ({
  isOpen,
  onClose,
  resource,
  onSubmit,
  onDelete,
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
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resource) {
      setName(resource.name);
      setUrl(resource.url);
      const isPredefined = (RESOURCE_CATEGORIES as readonly string[]).includes(resource.category);
      if (isPredefined) {
        setCategory(resource.category);
        setIsCustomCategory(false);
        setCustomCategory('');
      } else {
        setCategory('__custom__');
        setIsCustomCategory(true);
        setCustomCategory(resource.category);
      }
      setDescription(resource.description || '');
      setTagsInput((resource.tags || []).join(', '));
      setEcosystemId(resource.ecosystemId ? String(resource.ecosystemId) : 'none');
      setStatus(resource.status);
      setNotes(resource.notes || '');
      setConfirmDelete(false);
      setError(null);
    }
  }, [resource, isOpen]);

  if (!isOpen || !resource) return null;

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

    try {
      new URL(url.trim());
    } catch {
      setError('Please enter a valid URL.');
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
        id: resource.id,
        name: name.trim(),
        url: url.trim(),
        category: finalCategory,
        description: description.trim(),
        tags,
        ecosystemId: ecosystemId === 'none' ? null : parseInt(ecosystemId, 10),
        status,
        notes: notes.trim()
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update resource.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setLoading(true);
    try {
      await onDelete(resource.id);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to delete resource.');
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
              <Edit3 size={18} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Edit Resource #{resource.id}</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Update details or notes in the Resource Library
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

          {/* Name */}
          <div className="form-group">
            <label className="form-label">Resource Name *</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* URL */}
          <div className="form-group">
            <label className="form-label">Resource URL *</label>
            <input
              type="url"
              className="form-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* Category & Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              {!isCustomCategory ? (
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
                  <option value="__custom__">+ Custom Category...</option>
                </select>
              ) : (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    className="form-input"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setIsCustomCategory(false);
                      setCategory('AI Skills');
                    }}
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

          {/* Ecosystem */}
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

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <textarea
              className="form-textarea"
              rows={3}
              style={{ minHeight: '80px' }}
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
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Personal / Team Notes</label>
            <textarea
              className="form-textarea"
              rows={3}
              style={{ minHeight: '80px' }}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Footer Actions */}
          <div className="modal-footer" style={{ margin: '10px -24px -24px -24px', justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleDelete}
              disabled={loading}
              style={{ color: '#f87171', borderColor: confirmDelete ? '#ef4444' : undefined }}
            >
              <Trash2 size={15} />
              <span>{confirmDelete ? 'Confirm Delete?' : 'Delete'}</span>
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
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
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
