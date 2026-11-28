import React from 'react';
import { FolderKanban, Layers, Clock, CheckCircle2 } from 'lucide-react';
import { Project, CategoryStats, TagStats } from '../types/project';
import { isProjectPending } from '../services/projectService';

interface StatsBarProps {
  projects: Project[];
  categories: CategoryStats[];
  tags: TagStats[];
  pendingOnly?: boolean;
  onTogglePending?: () => void;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  projects,
  categories,
  pendingOnly,
  onTogglePending
}) => {
  const pendingCount = projects.filter(isProjectPending).length;
  const linkedCount = projects.filter(p => Boolean(p.linkedRepo)).length;
  const mvpProjects = projects.filter(p => typeof p.mvpProgress === 'number');
  const avgMvp = mvpProjects.length > 0
    ? Math.round(mvpProjects.reduce((sum, p) => sum + (p.mvpProgress || 0), 0) / mvpProjects.length)
    : 0;

  return (
    <div className="stats-strip">
      <div className="stat-card">
        <div className="stat-icon" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
          <FolderKanban size={22} />
        </div>
        <div className="stat-info">
          <div className="stat-value">{projects.length}</div>
          <div className="stat-label">Total Projects</div>
        </div>
      </div>

      <div
        className="stat-card"
        onClick={onTogglePending}
        role={onTogglePending ? 'button' : undefined}
        tabIndex={onTogglePending ? 0 : undefined}
        style={{
          cursor: onTogglePending ? 'pointer' : 'default',
          borderColor: pendingOnly ? 'rgba(245, 158, 11, 0.6)' : undefined,
          background: pendingOnly ? 'rgba(245, 158, 11, 0.08)' : undefined
        }}
        title="Click to filter pending / unlinked projects"
      >
        <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
          <Clock size={22} />
        </div>
        <div className="stat-info">
          <div className="stat-value">{pendingCount}</div>
          <div className="stat-label">Pending / Unlinked</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
          <CheckCircle2 size={22} />
        </div>
        <div className="stat-info">
          <div className="stat-value">{linkedCount > 0 ? `${avgMvp}%` : '0%'}</div>
          <div className="stat-label">Avg MVP ({linkedCount} linked)</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" style={{ background: 'rgba(129, 140, 248, 0.15)', color: '#818cf8' }}>
          <Layers size={22} />
        </div>
        <div className="stat-info">
          <div className="stat-value">{categories.length}</div>
          <div className="stat-label">Categories</div>
        </div>
      </div>
    </div>
  );
};
