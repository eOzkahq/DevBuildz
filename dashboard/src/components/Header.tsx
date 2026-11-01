import React from 'react';
import { Plus, Menu, RefreshCw, Network } from 'lucide-react';
import { GitHubAuth } from '../types/project';

interface HeaderProps {
  onAddProject: () => void;
  onOpenConnectModal: () => void;
  onOpenEcosystemModal: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  auth: GitHubAuth;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onAddProject,
  onOpenConnectModal,
  onOpenEcosystemModal,
  onRefresh,
  isRefreshing,
  auth,
  onToggleSidebar
}) => {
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
            <h1>DevBuildz Dashboard</h1>
            <p>All your projects, organised in one place.</p>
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

          {/* Ecosystem Management Button */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={onOpenEcosystemModal}
            title="Manage Ecosystems"
          >
            <Network size={15} />
            <span>Ecosystems</span>
          </button>

          {/* Connection Status Indicator */}
          <button
            className="btn btn-sm"
            onClick={onOpenConnectModal}
            title={
              auth.authenticated
                ? `Connected to GitHub as ${auth.username || 'user'} (Target: ${auth.repo})`
                : 'Disconnected from secure backend — Click to inspect or connect'
            }
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '0.78rem',
              fontWeight: 600,
              background: auth.authenticated ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              border: `1px solid ${auth.authenticated ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
              color: auth.authenticated ? '#34d399' : '#f87171',
              cursor: 'pointer'
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: auth.authenticated ? '#10b981' : '#ef4444',
                boxShadow: auth.authenticated ? '0 0 8px #10b981' : 'none',
                display: 'inline-block'
              }}
            />
            <span>{auth.authenticated ? 'Connected' : 'Disconnected'}</span>
          </button>

          <button className="btn btn-primary" onClick={onAddProject}>
            <Plus size={16} />
            <span>Add Project</span>
          </button>
        </div>
      </div>
    </header>
  );
};
