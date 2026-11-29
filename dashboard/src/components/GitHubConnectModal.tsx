import React, { useState } from 'react';
import { X, Key, ShieldCheck, AlertCircle, Loader2, ExternalLink, CheckCircle2, LogOut, Github, ChevronDown, ChevronUp } from 'lucide-react';
import { verifyAndSetGitHubToken, clearGitHubSession, startGitHubOAuthLogin, getRepoFullName } from '../services/github';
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
  const [showPatFallback, setShowPatFallback] = useState(false);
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
        authMethod: 'pat',
        repo: getRepoFullName(),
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
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Connect GitHub Account</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                {auth.repo || 'GitHub OAuth & Repository Sync'}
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
                      Connected ({auth.authMethod === 'oauth' ? 'OAuth' : auth.authMethod === 'shared' ? 'Shared' : 'PAT'})
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    {auth.repo ? (
                      <>Target: <strong style={{ color: '#cbd5e1' }}>{auth.repo}</strong> ({auth.branch || 'main'})</>
                    ) : (
                      <>GitHub Account Connected</>
                    )}
                  </span>
                  {auth.scopes && auth.scopes.length > 0 && (
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px' }}>
                      Scopes: <code style={{ color: '#38bdf8' }}>{auth.scopes.join(', ')}</code>
                    </div>
                  )}
                </div>
              </div>

              <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: 0, lineHeight: '1.5' }}>
                ✓ GitHub connection is active. You can create projects, edit details, update status and progress, and sync directly with the repository.
              </p>

              <div style={{ marginTop: '10px' }}>
                <a
                  href="https://github.com/settings/applications"
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: '0.78rem', color: '#38bdf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  Manage Organization Access / Revoke Grant on GitHub <ExternalLink size={12} />
                </a>
              </div>

              {auth.authMethod !== 'oauth' && (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(16, 185, 129, 0.25)' }}>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '0 0 10px 0' }}>
                    Link your personal GitHub account via OAuth to scan your repositories and sync phase-wise MVP progress:
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={startGitHubOAuthLogin}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Github size={15} />
                    <span>Link Personal Account with GitHub OAuth</span>
                  </button>
                </div>
              )}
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
          <div className="modal-body">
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
                padding: '16px',
                marginBottom: '18px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#38bdf8' }}>
                <ShieldCheck size={18} />
                <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Primary: Sign in with GitHub OAuth</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: '1.6', margin: '0 0 14px 0' }}>
                Authorize DevBuildz with your GitHub account to automatically discover repositories, track phase-wise MVP milestones, and sync progress.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={startGitHubOAuthLogin}
                style={{ width: '100%', justifyContent: 'center', padding: '10px 16px', fontSize: '0.9rem' }}
              >
                <Github size={18} />
                <span>Continue with GitHub</span>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowPatFallback(!showPatFallback)}
              style={{
                width: '100%',
                justifyContent: 'space-between',
                color: '#94a3b8',
                padding: '8px 10px',
                border: '1px solid rgba(148, 163, 184, 0.15)',
                borderRadius: '8px'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                <Key size={14} />
                Advanced: Use Personal Access Token (PAT)
              </span>
              {showPatFallback ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showPatFallback && (
              <form onSubmit={handleConnect} style={{ marginTop: '14px' }}>
                <div className="form-group">
                  <label className="form-label">GitHub Personal Access Token (PAT)</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="ghp_... or github_pat_..."
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    required
                  />
                </div>

                <div style={{ marginBottom: '12px' }}>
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

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <a
                    href="https://github.com/settings/tokens"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#38bdf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem' }}
                  >
                    Generate PAT <ExternalLink size={12} />
                  </a>
                  <button type="submit" className="btn btn-secondary btn-sm" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Connecting...</span>
                      </>
                    ) : (
                      <>
                        <Key size={14} />
                        <span>Connect with PAT</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            <div className="modal-footer" style={{ margin: '20px -24px -24px -24px' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
