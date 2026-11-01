import React, { useState } from 'react';
import { X, Key, ShieldCheck, AlertCircle, Loader2, ExternalLink, CheckCircle2, LogOut } from 'lucide-react';
import { verifyAndSetGitHubToken, clearGitHubSession } from '../services/github';
import { GitHubAuth } from '../types/project';

interface GitHubConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  auth: GitHubAuth;
  onSuccess: (auth: GitHubAuth) => void;
  onDisconnect: () => void;
}

export const GitHubConnectModal: React.FC<GitHubConnectModalProps> = ({
  isOpen,
  onClose,
  auth,
  onSuccess,
  onDisconnect
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const token = tokenInput.trim();
    if (!token) {
      setError('Please enter a GitHub Personal Access Token.');
      return;
    }

    setLoading(true);
    try {
      const user = await verifyAndSetGitHubToken(token, remember);
      onSuccess({
        token,
        username: user.login,
        avatarUrl: user.avatar_url,
        authenticated: true,
        repo: 'Inkesk-Dozing/DevBuildz',
        branch: 'main'
      });
      setTokenInput('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate token with GitHub.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnectClick = () => {
    clearGitHubSession();
    onDisconnect();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '560px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <Key size={18} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Connect GitHub Repository</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Inkesk-Dozing / DevBuildz
              </span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

        {auth.authenticated ? (
          <div className="modal-body">
            <div
              style={{
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                {auth.avatarUrl ? (
                  <img
                    src={auth.avatarUrl}
                    alt={auth.username || 'User'}
                    style={{ width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #10b981' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: 'rgba(16, 185, 129, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#10b981'
                    }}
                  >
                    <CheckCircle2 size={24} />
                  </div>
                )}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: '#f8fafc' }}>
                      {auth.username}
                    </h3>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '12px',
                        background: 'rgba(16, 185, 129, 0.2)',
                        color: '#34d399',
                        border: '1px solid rgba(16, 185, 129, 0.4)'
                      }}
                    >
                      Connected
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    Target: <strong style={{ color: '#cbd5e1' }}>Inkesk-Dozing/DevBuildz</strong> (main)
                  </span>
                </div>
              </div>

              <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: 0, lineHeight: '1.5' }}>
                ✓ GitHub connection is active. You can create projects, edit details, update status and progress, and sync directly with the repository.
              </p>
            </div>

            <div className="modal-footer" style={{ margin: '0 -24px -24px -24px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDisconnectClick}
                style={{ color: '#f87171' }}
              >
                <LogOut size={15} />
                <span>Disconnect</span>
              </button>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConnect} className="modal-body">
            {error && (
              <div
                style={{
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
                }}
              >
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div
              style={{
                background: 'rgba(14, 22, 38, 0.8)',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                borderRadius: '10px',
                padding: '14px 16px',
                marginBottom: '18px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#38bdf8' }}>
                <ShieldCheck size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Direct GitHub Connection</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>
                Your token connects directly to official <code>api.github.com</code>. It is never routed through any third-party server or external proxy.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">GitHub Personal Access Token (PAT)</label>
              <input
                type="password"
                className="form-input"
                placeholder="ghp_... or github_pat_..."
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', color: '#cbd5e1' }}>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  style={{ accentColor: '#38bdf8' }}
                />
                <span>Remember on this browser (stay logged in across refreshes)</span>
              </label>
            </div>

            <div style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: '1.5' }}>
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#38bdf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                Generate a Personal Access Token on GitHub <ExternalLink size={12} />
              </a>
            </div>

            <div className="modal-footer" style={{ margin: '20px -24px -24px -24px' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <Key size={16} />
                    <span>Connect Repository</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
