import React from 'react';
import { FolderKanban, Layers, Tags, Network } from 'lucide-react';
import { Project, CategoryStats, TagStats } from '../types/project';

interface StatsBarProps {
  projects: Project[];
  categories: CategoryStats[];
  tags: TagStats[];
}

export const StatsBar: React.FC<StatsBarProps> = ({ projects, categories, tags }) => {
  const ecosystemCount = projects.filter(p => p.parent !== null).length;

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

      <div className="stat-card">
        <div className="stat-icon" style={{ background: 'rgba(129, 140, 248, 0.15)', color: '#818cf8' }}>
          <Layers size={22} />
        </div>
        <div className="stat-info">
          <div className="stat-value">{categories.length}</div>
          <div className="stat-label">Categories</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" style={{ background: 'rgba(52, 211, 153, 0.15)', color: '#34d399' }}>
          <Tags size={22} />
        </div>
        <div className="stat-info">
          <div className="stat-value">{tags.length}</div>
          <div className="stat-label">Unique Tags</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" style={{ background: 'rgba(251, 191, 36, 0.15)', color: '#fbbf24' }}>
          <Network size={22} />
        </div>
        <div className="stat-info">
          <div className="stat-value">{ecosystemCount}</div>
          <div className="stat-label">Ecosystem Components</div>
        </div>
      </div>
    </div>
  );
};
