import React, { useState } from 'react';
import { Ecosystem, Project, CreateEcosystemPayload, EditEcosystemPayload, GitHubAuth } from '../types/project';
import { getNextAvailableEcosystemId } from '../services/projectService';
import { X, Network, Plus, Edit2, Trash2, AlertCircle, CheckCircle2, Loader2, Sparkles, ShieldAlert } from 'lucide-react';

interface EcosystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  ecosystems: Ecosystem[];
  projects: Project[];
  auth: GitHubAuth;
  onCreateEcosystem: (payload: CreateEcosystemPayload) => Promise<void>;
  onUpdateEcosystem: (payload: EditEcosystemPayload) => Promise<void>;
  onDeleteEcosystem: (id: number) => Promise<void>;
}

export const EcosystemModal: React.FC<EcosystemModalProps> = ({
  isOpen,
  onClose,
  ecosystems,
  projects,
  auth,
  onCreateEcosystem,
  onUpdateEcosystem,
  onDeleteEcosystem
}) => {
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [editingEco, setEditingEco] = useState<Ecosystem | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const nextId = getNextAvailableEcosystemId(ecosystems);

  const startCreate = () => {
    setName('');
    setDescription('');
    setError(null);
    setSuccess(null);
    setView('create');
  };

  const startEdit = (eco: Ecosystem) => {
    setEditingEco(eco);
    setName(eco.name);
    setDescription(eco.description);
    setError(null);
    setSuccess(null);
    setView('edit');
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError('Ecosystem name is required.');
      return;
    }

    setLoading(true);
    try {
      await onCreateEcosystem({
        name: name.trim(),
        description: description.trim()
      });
      setSuccess(`Ecosystem "${name.trim()}" created successfully!`);
      setTimeout(() => {
        setView('list');
        setSuccess(null);
      }, 900);
    } catch (err: any) {
      setError(err.message || 'Failed to create ecosystem.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEco) return;
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError('Ecosystem name is required.');
      return;
    }

    setLoading(true);
    try {
      await onUpdateEcosystem({
        id: editingEco.id,
        name: name.trim(),
        description: description.trim()
      });
      setSuccess(`Ecosystem "${name.trim()}" updated successfully!`);
      setTimeout(() => {
        setView('list');
        setEditingEco(null);
        setSuccess(null);
      }, 900);
    } catch (err: any) {
      setError(err.message || 'Failed to update ecosystem.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eco: Ecosystem) => {
    setError(null);
    setSuccess(null);

    // Safeguard check
    const assigned = projects.filter(
      p => (p.parent || '').toLowerCase() === eco.name.toLowerCase()
    );

    if (assigned.length > 0) {
      setError(
        `Cannot delete "${eco.name}". There are ${assigned.length} project(s) assigned to it (e.g. #${assigned[0].number} ${assigned[0].name}). Please reassign or detach these projects first.`
      );
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ecosystem "${eco.name}" (ID: ${eco.id})?`)) {
      return;
    }

    setLoading(true);
    try {
      await onDeleteEcosystem(eco.id);
      setSuccess(`Ecosystem "${eco.name}" deleted.`);
      setTimeout(() => setSuccess(null), 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete ecosystem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '780px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <Network size={18} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Ecosystem Management</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Organize projects into research & product ecosystems
              </span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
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
              padding: '10px 14px',
              color: '#fcd34d',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px'
            }}>
              <ShieldAlert size={16} />
              <span>Running in read-only mode. Connect GitHub token or configure <code>.env.local</code> to persist ecosystem changes.</span>
            </div>
          )}

          {/* LIST VIEW */}
          {view === 'list' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  {ecosystems.length} Registered Ecosystem{ecosystems.length === 1 ? '' : 's'}
                </span>
                <button className="btn btn-primary btn-sm" onClick={startCreate}>
                  <Plus size={14} />
                  Add Ecosystem
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {ecosystems.map((eco) => {
                  const count = projects.filter(
                    p => (p.parent || '').toLowerCase() === eco.name.toLowerCase()
                  ).length;

                  return (
                    <div
                      key={eco.id}
                      style={{
                        background: 'rgba(15, 23, 42, 0.6)',
                        border: '1px solid rgba(56, 189, 248, 0.15)',
                        borderRadius: '10px',
                        padding: '14px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '16px'
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                          <span
                            style={{
                              fontFamily: 'monospace',
                              fontSize: '0.72rem',
                              background: 'rgba(56, 189, 248, 0.12)',
                              color: '#38bdf8',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontWeight: 700
                            }}
                          >
                            ID #{eco.id}
                          </span>
                          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>
                            {eco.name}
                          </h4>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              background: count > 0 ? 'rgba(56, 189, 248, 0.12)' : 'rgba(148, 163, 184, 0.1)',
                              color: count > 0 ? '#38bdf8' : '#94a3b8',
                              fontWeight: 600
                            }}
                          >
                            {count} project{count === 1 ? '' : 's'}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8', lineHeight: '1.4' }}>
                          {eco.description || 'No description provided.'}
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => startEdit(eco)}
                          title="Edit Ecosystem"
                          disabled={loading}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(eco)}
                          title={count > 0 ? `Cannot delete: ${count} projects assigned` : 'Delete Ecosystem'}
                          disabled={loading || count > 0}
                          style={{
                            color: count > 0 ? '#64748b' : '#f87171',
                            opacity: count > 0 ? 0.5 : 1
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CREATE FORM */}
          {view === 'create' && (
            <form onSubmit={handleCreateSubmit}>
              <div style={{
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                borderRadius: '8px',
                padding: '10px 14px',
                marginBottom: '16px',
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#38bdf8'
              }}>
                <Sparkles size={16} />
                <span>Automatic ID assigned: <strong>ID #{nextId}</strong></span>
              </div>

              <div className="form-group">
                <label className="form-label">Ecosystem Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. VIBHU, Zenoska, CodeAtlas"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '80px' }}
                  placeholder="Describe the focus and architecture of this ecosystem..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="modal-footer" style={{ margin: '24px -24px -24px -24px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setView('list')}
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
                      <span>Creating Ecosystem...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      <span>Create Ecosystem</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* EDIT FORM */}
          {view === 'edit' && editingEco && (
            <form onSubmit={handleEditSubmit}>
              <div style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                padding: '10px 14px',
                marginBottom: '16px',
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#94a3b8'
              }}>
                <span>Ecosystem ID: <strong>#{editingEco.id}</strong> (Preserved)</span>
                <span>Created: {new Date(editingEco.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="form-group">
                <label className="form-label">Ecosystem Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Renaming this ecosystem will automatically update all projects assigned to it.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '80px' }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="modal-footer" style={{ margin: '24px -24px -24px -24px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setView('list')}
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
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
