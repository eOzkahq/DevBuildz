import React from 'react';
import { Plus, Menu, Github } from 'lucide-react';
import { GitHubAuth } from '../types/project';

interface HeaderProps {
  onAddProject: () => void;
  onOpenConnectModal: () => void;
  auth: GitHubAuth;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onAddProject,
  onOpenConnectModal,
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
          {!auth.authenticated && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={onOpenConnectModal}
              title="Connect GitHub for write operations"
            >
              <Github size={15} />
              <span>Connect</span>
            </button>
          )}

          <button className="btn btn-primary" onClick={onAddProject}>
            <Plus size={16} />
            <span>Add Project</span>
          </button>
        </div>
      </div>
    </header>
  );
};
