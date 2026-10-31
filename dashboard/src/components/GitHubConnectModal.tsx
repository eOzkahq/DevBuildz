import React, { useState } from 'react';
import { X, Key, ShieldCheck, AlertCircle, Loader2, ExternalLink } from 'lucide-react';
import { verifyAndSetGitHubToken } from '../services/github';
import { GitHubAuth } from '../types/project';

interface GitHubConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (auth: GitHubAuth) => void;
}

export const GitHubConnectModal: React.FC<GitHubConnectModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [tokenInput, setTokenInput] = useState('');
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
      const user = await verifyAndSetGitHubToken(token);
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '580px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <Key size={18} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Connect GitHub Repository</h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                In-Memory Session Authentication
              </span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleConnect} className="modal-body">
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

          <div style={{
            background: 'rgba(14, 22, 38, 0.8)',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            borderRadius: '10px',
            padding: '14px 16px',
            marginBottom: '18px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#38bdf8' }}>
              <ShieldCheck size={18} />
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Security Guarantee</span>
            </div>
            <ul style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: '1.6', paddingLeft: '20px' }}>
              <li>Token is kept <strong>in memory only</strong> during this session.</li>
              <li>Never stored in <code>localStorage</code>, <code>sessionStorage</code>, or cookies.</li>
              <li>Never printed in logs or sent anywhere except official <code>api.github.com</code>.</li>
              <li>Closing or refreshing the tab automatically discards the token.</li>
            </ul>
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

          <div style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: '1.5' }}>
            <p style={{ marginBottom: '6px' }}>
              <strong>Minimum required permissions:</strong>
            </p>
            <ul style={{ paddingLeft: '18px', marginBottom: '10px' }}>
              <li>Classic PAT: <code>repo</code> scope (Full control of private repositories)</li>
              <li>Fine-grained PAT: Repository access to <code>Inkesk-Dozing/DevBuildz</code> with <code>Contents: Read and write</code></li>
            </ul>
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
                  <span>Authenticate Session</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
