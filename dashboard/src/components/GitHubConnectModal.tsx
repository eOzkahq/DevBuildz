import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Server,
  RefreshCw,
  Terminal,
  Radio
} from 'lucide-react';
import { verifyAndSetGitHubToken, isGitHubPages, getStoredBackendUrl, setStoredBackendUrl } from '../services/github';
import { GitHubAuth } from '../types/project';

interface GitHubConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  auth: GitHubAuth;
  onRefreshAuth: (customBackendUrl?: string) => Promise<void>;
  onSuccess: (auth: GitHubAuth) => void;
}

export const GitHubConnectModal: React.FC<GitHubConnectModalProps> = ({
  isOpen,
  onClose,
  auth,
  onRefreshAuth,
  onSuccess
}) => {
  const onPages = isGitHubPages();
  const [backendUrl, setBackendUrl] = useState(getStoredBackendUrl());
  const [tokenInput, setTokenInput] = useState('');
  const [showManualToken, setShowManualToken] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTestBackend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const cleanUrl = backendUrl.trim().replace(/\/+$/, '');
      setStoredBackendUrl(cleanUrl);
      await onRefreshAuth(cleanUrl);
      setSuccessMsg('Connected successfully to secure backend!');
    } catch (err: any) {
      setError(err.message || 'Failed to connect to backend server. Make sure `node server.js` is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const token = tokenInput.trim();
    if (!token) {
      setError('Please enter a GitHub Personal Access Token.');
      return;
    }

    setLoading(true);
    try {
      const user = await verifyAndSetGitHubToken(token);
      onSuccess({
        token: null, // Never expose token
        username: user.login,
        avatarUrl: user.avatar_url,
        authenticated: true,
        repo: 'Inkesk-Dozing/DevBuildz',
        branch: 'main'
      });
      setTokenInput('');
      setSuccessMsg('Authenticated session successfully.');
      setTimeout(onClose, 600);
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
        style={{ maxWidth: '620px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              className="brand-icon"
              style={{
                width: '36px',
                height: '36px',
                background: auth.authenticated ? 'rgba(16, 185, 129, 0.2)' : 'rgba(56, 189, 248, 0.2)',
                color: auth.authenticated ? '#10b981' : '#38bdf8'
              }}
            >
              {auth.authenticated ? <CheckCircle2 size={20} /> : <Server size={20} />}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
                {auth.authenticated ? 'GitHub Connection' : 'Connect GitHub Backend'}
              </h2>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {auth.authenticated ? 'Authentication Active' : 'Secure Environment & Repository Link'}
              </span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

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
                marginBottom: '16px'
              }}
            >
              {error}
            </div>
          )}

          {successMsg && (
            <div
              style={{
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#6ee7b7',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}
            >
              {successMsg}
            </div>
          )}

          {/* Connected State */}
          {auth.authenticated ? (
            <div>
              <div
                style={{
                  background: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '12px',
                  padding: '18px 20px',
                  marginBottom: '18px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                  {auth.avatarUrl ? (
                    <img
                      src={auth.avatarUrl}
                      alt={auth.username || 'GitHub User'}
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '50%',
                        border: '2px solid #10b981'
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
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
                      <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc' }}>
                        {auth.username}
                      </span>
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
                      Target: <strong style={{ color: '#cbd5e1' }}>{auth.repo}</strong> (branch: {auth.branch})
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: '0.82rem',
                    color: '#cbd5e1',
                    lineHeight: '1.5',
                    background: 'rgba(0, 0, 0, 0.2)',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <p style={{ margin: '0 0 6px 0', fontWeight: 600, color: '#34d399' }}>
                    ✓ Configuration active &amp; verified
                  </p>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.78rem' }}>
                    Credentials were automatically detected from <code>.env.local</code>. All write operations (creating projects, editing details, updating ecosystems) are authorized and committed directly.
                  </p>
                </div>
              </div>

              <div className="modal-footer" style={{ margin: '0 -24px -24px -24px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onRefreshAuth()}
                  disabled={loading}
                >
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                  <span>Re-verify Connection</span>
                </button>
                <button type="button" className="btn btn-primary" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* Disconnected State */
            <div>
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  marginBottom: '18px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#38bdf8' }}>
                  <Radio size={18} />
                  <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                    {onPages ? 'Connect GitHub Pages to Local Secure Backend' : 'Secure Environment Connection'}
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 10px 0', lineHeight: '1.5' }}>
                  {onPages
                    ? 'Because GitHub Pages is a static host, `.env.local` runs securely on your computer so secrets are never published. Ensure your backend is running locally.'
                    : 'The dashboard automatically connects to the backend server to read your `.env.local` configuration.'}
                </p>

                <form onSubmit={handleTestBackend}>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label className="form-label" style={{ fontSize: '0.8rem' }}>
                      Secure Backend Server URL
                    </label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="url"
                        className="form-input"
                        placeholder="http://127.0.0.1:4173"
                        value={backendUrl}
                        onChange={(e) => setBackendUrl(e.target.value)}
                        required
                        style={{ flex: 1 }}
                      />
                      <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        <span>Connect</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Instructions if .env.local needs setup */}
              <div
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(148, 163, 184, 0.15)',
                  borderRadius: '10px',
                  padding: '14px 16px',
                  marginBottom: '18px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: '#cbd5e1' }}>
                  <Terminal size={16} />
                  <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Quick Start Instructions</span>
                </div>
                <ol style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0, paddingLeft: '18px', lineHeight: '1.6' }}>
                  <li>
                    Verify <code>.env.local</code> exists in the repository root:
                    <pre
                      style={{
                        background: '#090d16',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        color: '#38bdf8',
                        marginTop: '4px',
                        marginBottom: '4px',
                        fontFamily: 'monospace'
                      }}
                    >
                      GITHUB_TOKEN=your_personal_access_token{'\n'}GITHUB_OWNER=Inkesk-Dozing{'\n'}GITHUB_REPO=DevBuildz
                    </pre>
                  </li>
                  <li>
                    Start the local backend server in terminal: <code>node server.js</code>
                  </li>
                  <li>Click <strong>Connect</strong> above to link automatically.</li>
                </ol>
              </div>

              {/* Optional in-memory fallback */}
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '12px' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8' }}
                  onClick={() => setShowManualToken(!showManualToken)}
                >
                  <span>Or authenticate temporary in-memory session</span>
                  <span>{showManualToken ? '▲' : '▼'}</span>
                </button>

                {showManualToken && (
                  <form onSubmit={handleManualTokenSubmit} style={{ marginTop: '12px' }}>
                    <div className="form-group">
                      <input
                        type="password"
                        className="form-input"
                        placeholder="ghp_... (kept in memory only)"
                        value={tokenInput}
                        onChange={(e) => setTokenInput(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-secondary btn-sm" style={{ width: '100%' }} disabled={loading}>
                      Authenticate In-Memory Only
                    </button>
                  </form>
                )}
              </div>

              <div className="modal-footer" style={{ margin: '16px -24px -24px -24px' }}>
                <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
