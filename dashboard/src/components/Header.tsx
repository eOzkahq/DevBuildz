import React from 'react';
import { Plus, Menu, Github, RefreshCw, Network, CheckCircle2, GitBranch } from 'lucide-react';
import { GitHubAuth } from '../types/project';
import { DashboardSection } from './Sidebar';

interface HeaderProps {
  activeSection: DashboardSection;
  onAddProject: () => void;
  onAddResource?: () => void;
  onOpenConnectModal: () => void;
  onOpenEcosystemModal: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onSyncAccount?: () => void;
  isSyncingAccount?: boolean;
  syncStatusText?: string | null;
  auth: GitHubAuth;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onAddProject,
  onAddResource,
  onOpenConnectModal,
  onOpenEcosystemModal,
  onRefresh,
  isRefreshing,
  onSyncAccount,
  isSyncingAccount,
  syncStatusText,
  auth,
  onToggleSidebar
}) => {
  const isResources = activeSection === 'resources';

  return (
    <header className="top-header">
      <div className="header-top-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={onToggleSidebar}
            style={{ padding: '6px' }}
            title="Toggle Menu"
          >
            <Menu size={22} />
          </button>
          <div className="header-title-group">
            <h1>{isResources ? 'Resource Library' : 'DevBuildz Dashboard'}</h1>
            <p>
              {isResources
                ? 'Curated repositories, AI skills, plugins, and developer tools for research & development.'
                : 'All your projects, organised in one place.'}
            </p>
          </div>
        </div>

        <div className="header-actions">
          {/* Refresh Data Button */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Reload latest repository data from GitHub"
          >
            <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>

          {/* Sync from User GitHub Account (OAuth / PAT) */}
          {!isResources && auth.authenticated && auth.token && onSyncAccount && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={onSyncAccount}
              disabled={isSyncingAccount}
              title={syncStatusText || 'Scan your GitHub account repos & sync phase-wise MVP progress'}
              style={{
                borderColor: 'rgba(56, 189, 248, 0.35)',
                color: '#38bdf8'
              }}
            >
              <GitBranch size={15} className={isSyncingAccount ? 'animate-spin' : ''} />
              <span>{isSyncingAccount ? (syncStatusText || 'Syncing...') : 'Sync GitHub'}</span>
            </button>
          )}

          {/* Ecosystem Management Button (relevant for projects) */}
          {!isResources && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={onOpenEcosystemModal}
              title="Manage Ecosystems"
            >
              <Network size={15} />
              <span>Ecosystems</span>
            </button>
          )}

          {/* Authentication Badge / Connect Button */}
          {auth.authenticated ? (
            <button
              className="btn btn-ghost btn-sm"
              onClick={onOpenConnectModal}
              title={`Connected as ${auth.username || 'user'} — Click to view details`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 10px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: '20px'
              }}
            >
              {auth.avatarUrl ? (
                <img
                  src={auth.avatarUrl}
                  alt={auth.username || 'User'}
                  style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                />
              ) : (
                <CheckCircle2 size={16} color="#10b981" />
              )}
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#34d399' }}>
                @{auth.username || 'Connected'}
              </span>
              {auth.devbuildzId && (
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    padding: '1px 6px',
                    borderRadius: '9999px',
                    background: 'rgba(56, 189, 248, 0.15)',
                    color: '#38bdf8'
                  }}
                >
                  {auth.devbuildzId}
                </span>
              )}
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 6px #10b981'
                }}
              />
            </button>
          ) : (
            <button
              className="btn btn-secondary btn-sm"
              onClick={onOpenConnectModal}
              title="Sign in with GitHub to get your DevBuildz ID and add projects"
            >
              <Github size={15} />
              <span>Sign in with GitHub</span>
            </button>
          )}

          {/* Section-Contextual Primary Action Button */}
          {isResources ? (
            <button
              className="btn btn-primary"
              onClick={onAddResource}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              <span>Add Resource</span>
            </button>
          ) : (
            <button className="btn btn-primary" onClick={onAddProject}>
              <Plus size={16} />
              <span>Add Project</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
